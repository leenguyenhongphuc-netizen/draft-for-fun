// ⚡ Đường truyền nhanh cho trò đánh trực tiếp: hai máy nối thẳng với nhau (WebRTC), kênh của phòng chỉ dùng để "bắt tay".
// Không nối thẳng được (khác mạng, 4G chặn…) thì tự đi đường vòng qua kênh của phòng, thưa hơn.
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
const RELAY_MS = 95;

export function createFastLink({ me, send, onHostData, onSnap }) {
  const forceRelay = new URLSearchParams(location.search).has('relay');
  const peers = new Map();       // id -> { pc, dc, open, cand, at }
  let hostId = null, retry = null, lastRelayDown = 0, lastRelayUp = 0, pendUp = null, upTimer = null, dead = false;
  const echo = {};               // chủ phòng: id -> dấu giờ gần nhất của máy kia, gửi trả để đo độ trễ

  const drop = (id) => { const p = peers.get(id); if (!p) return; peers.delete(id); try { p.dc && p.dc.close(); p.pc.close(); } catch { /* đã đóng */ } };
  const isOpen = (id) => { const p = peers.get(id); return !!(p && p.dc && p.dc.readyState === 'open'); };
  function make(id, sid) {
    drop(id);
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const p = { pc, dc: null, cand: [], sid, at: Date.now() };
    peers.set(id, p);
    pc.onicecandidate = (e) => { if (e.candidate) send({ t: 'rtc', from: me, to: id, sid, c: e.candidate.toJSON() }); };
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState) && peers.get(id) === p) drop(id); };
    return p;
  }
  function wire(id, p, dc) {
    p.dc = dc;
    dc.onmessage = (e) => { let d; try { d = JSON.parse(e.data); } catch { return; } if (hostId) onSnap(d, true); else up(id, d); };
  }
  const up = (id, d) => { if (d && typeof d === 'object') { if (d.ts) echo[id] = d.ts; onHostData(id, d); } };
  async function dial() {
    if (dead || !hostId || forceRelay || typeof RTCPeerConnection === 'undefined' || isOpen(hostId)) return;
    const old = peers.get(hostId); if (old && Date.now() - old.at < 7000) return;
    const id = hostId, sid = Math.random().toString(36).slice(2, 9);
    try {
      const p = make(id, sid);
      wire(id, p, p.pc.createDataChannel('g', { ordered: false, maxRetransmits: 0 }));
      await p.pc.setLocalDescription(await p.pc.createOffer());
      send({ t: 'rtc', from: me, to: id, sid, d: p.pc.localDescription.toJSON() });
    } catch { drop(id); }
  }
  return {
    /** Máy khách: nối tới chủ phòng (gọi nhiều lần cũng không sao) */
    connect(id) { if (hostId === id && retry) return; hostId = id; clearInterval(retry); retry = setInterval(dial, 2500); dial(); },
    async signal(m) {
      if (m.to !== me || typeof m.from !== 'string') return;
      try {
        if (m.d && m.d.type === 'offer') {
          if (hostId || forceRelay) return;
          const p = make(m.from, m.sid);
          p.pc.ondatachannel = (e) => wire(m.from, p, e.channel);
          await p.pc.setRemoteDescription(m.d); p.ready = true;
          for (const c of p.cand.splice(0)) await p.pc.addIceCandidate(c);
          await p.pc.setLocalDescription(await p.pc.createAnswer());
          send({ t: 'rtc', from: me, to: m.from, sid: m.sid, d: p.pc.localDescription.toJSON() });
          return;
        }
        const p = peers.get(m.from); if (!p || p.sid !== m.sid) return;
        if (m.d) { await p.pc.setRemoteDescription(m.d); p.ready = true; for (const c of p.cand.splice(0)) await p.pc.addIceCandidate(c); } else if (m.c) { if (p.ready) await p.pc.addIceCandidate(m.c); else p.cand.push(m.c); }
      } catch (e) { console.warn('rtc', e); }
    },
    relayUp: (id, d) => up(id, d),
    /** Chủ phòng: gửi hình trận cho mọi máy */
    down(ids, msg) {
      let str = null, relay = false; msg.e = echo;
      for (const id of ids) {
        if (isOpen(id)) { const dc = peers.get(id).dc; if (dc.bufferedAmount < 60000) { str ||= JSON.stringify(msg); try { dc.send(str); } catch { /* rớt 1 khung không sao */ } } } else relay = true;
      }
      const now = performance.now();
      if (relay && (msg.over || now - lastRelayDown >= RELAY_MS)) { lastRelayDown = now; send({ t: 'fs', d: msg }); }
    },
    /** Máy khách: gửi thao tác */
    up(d, urgent) {
      d.ts = Math.round(performance.now());
      if (isOpen(hostId)) { try { peers.get(hostId).dc.send(JSON.stringify(d)); } catch { /* gửi lại ở nhịp sau */ } return; }
      pendUp = d; const wait = RELAY_MS - (performance.now() - lastRelayUp);
      const go = () => { clearTimeout(upTimer); upTimer = null; if (!pendUp) return; lastRelayUp = performance.now(); send({ t: 'fi', from: me, d: pendUp }); pendUp = null; };
      if (urgent || wait <= 0) go(); else upTimer ||= setTimeout(go, wait);
    },
    direct: () => isOpen(hostId),
    close() { dead = true; clearInterval(retry); clearTimeout(upTimer); [...peers.keys()].forEach(drop); },
  };
}
