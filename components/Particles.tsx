'use client'

const PARTICLES = [
  { w:280, h:220, l:12, t:8,  bg:'#2563eb', dur:22, delay:0.5 },
  { w:180, h:320, l:58, t:15, bg:'#7c3aed', dur:26, delay:1.2 },
  { w:350, h:180, l:28, t:62, bg:'#059669', dur:24, delay:2.1 },
  { w:140, h:260, l:72, t:38, bg:'#2563eb', dur:28, delay:0.8 },
  { w:420, h:150, l:5,  t:75, bg:'#7c3aed', dur:21, delay:3.0 },
  { w:200, h:380, l:85, t:10, bg:'#059669', dur:30, delay:1.7 },
  { w:160, h:200, l:42, t:50, bg:'#2563eb', dur:23, delay:0.3 },
  { w:300, h:280, l:65, t:80, bg:'#7c3aed', dur:27, delay:2.5 },
  { w:240, h:160, l:20, t:30, bg:'#059669', dur:25, delay:1.0 },
  { w:380, h:340, l:48, t:55, bg:'#2563eb', dur:29, delay:3.5 },
  { w:120, h:290, l:78, t:22, bg:'#7c3aed', dur:22, delay:0.6 },
  { w:260, h:210, l:8,  t:68, bg:'#059669', dur:26, delay:2.8 },
  { w:310, h:170, l:90, t:45, bg:'#2563eb', dur:24, delay:1.4 },
  { w:190, h:350, l:35, t:85, bg:'#7c3aed', dur:28, delay:0.9 },
  { w:440, h:230, l:52, t:5,  bg:'#059669', dur:31, delay:2.2 },
  { w:170, h:140, l:15, t:42, bg:'#2563eb', dur:20, delay:3.8 },
  { w:330, h:300, l:68, t:70, bg:'#7c3aed', dur:23, delay:1.6 },
  { w:210, h:250, l:82, t:28, bg:'#059669', dur:27, delay:0.4 },
  { w:290, h:190, l:38, t:15, bg:'#2563eb', dur:25, delay:2.9 },
  { w:150, h:370, l:95, t:58, bg:'#7c3aed', dur:22, delay:1.1 },
]

export function Particles() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute inset-0">
        {PARTICLES.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full blur-xl opacity-20"
            style={{
              width: p.w + 'px',
              height: p.h + 'px',
              left: p.l + '%',
              top: p.t + '%',
              background: p.bg,
              animation: `float ${p.dur}s ease-in-out infinite`,
              animationDelay: p.delay + 's',
            }}
          />
        ))}
      </div>
    </div>
  )
}
