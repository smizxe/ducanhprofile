/* global React, ReactDOM */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

const DATA = JSON.parse(document.getElementById('data').textContent);

/* ============================================================
   ROLE WHEEL — vertical slot of role names, center is in focus,
   adjacent are blurred & dimmed. Auto-cycles, can be scrolled.
   ============================================================ */
function RoleWheel({ roles, step, onAdvance, onReverse }) {
  const N = roles.length;
  const idx = ((step % N) + N) % N;
  const wheelRef = useRef(null);

  // wheel keyboard / wheel-scroll
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    let acc = 0;
    const onWheel = (e) => {
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) > 40) {
        acc > 0 ? onAdvance() : onReverse();
        acc = 0;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [onAdvance, onReverse]);

  return (
    <div className="role-wheel" ref={wheelRef}>
      <div className="role-wheel-mark" />
      <div className="role-wheel-inner">
        {roles.map((r, i) => {
          let rel = i - idx;
          if (rel > N / 2) rel -= N;
          if (rel < -N / 2) rel += N;
          const abs = Math.abs(rel);
          const blur = Math.min(abs * 5, 14);
          const opacity = abs === 0 ? 1 : Math.max(0.18, 0.55 - abs * 0.18);
          const scale = abs === 0 ? 1 : (1 - abs * 0.1);
          const ty = rel * 64;
          return (
            <div
              key={i}
              className={'role-item ' + (rel === 0 ? 'is-current' : '')}
              style={{
                transform: `translateY(calc(-50% + ${ty}px)) scale(${scale})`,
                filter: blur ? `blur(${blur}px)` : 'none',
                opacity,
                zIndex: 10 - abs,
              }}
              aria-hidden={rel !== 0}
            >
              {r.vi}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   HERO
   ============================================================ */
function Hero({ step, advance, reverse }) {
  const roles = DATA.roles;
  const idx = step % roles.length;
  const current = roles[idx];

  return (
    <section className="hero" id="top">
      <div className="shell">
        <div className="hero-frame">
          <span className="corner-tag tl">● PROFILE · ONLINE</span>
          <span className="corner-tag tr">DEE.A · SAIGON / VN</span>

          <div className="hero-meta">
            <span>ID · <b>DEE.A</b></span>
            <span>BORN · <b>28.08.199x</b></span>
            <span>FRAME · <b>1m72 / 60kg</b></span>
            <span>BOOKING · <b>+84 989 444 747</b></span>
          </div>

          <h1 className="hero-name">
            <em>Đỗ Đức</em> <span className="accent">Anh</span><span style={{color:'var(--red)'}}>.</span>
          </h1>

          <div className="hero-tagline">
            Một nghệ sĩ — sáu vai trò song hành. Từ sân khấu ảo thuật đến màn ảnh điện ảnh.
          </div>

          <div className="iam">
            <span className="iam-prefix">Tôi là</span>
            <RoleWheel roles={roles} step={step} onAdvance={advance} onReverse={reverse} />
          </div>

          <div className="iam-desc" key={step}>
            {current.desc}
          </div>

          <div className="cta-row">
            <a href="#filmography" className="btn primary">
              Xem dự án <span className="arr">→</span>
            </a>
            <a href="#signal" className="btn ghost">
              Liên hệ booking <span className="arr">↗</span>
            </a>
            <span className="cta-hint">SCROLL · KÉO · HOẶC CLICK ĐỂ ĐỔI VAI</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   MANIFEST — short copy + portrait on right
   ============================================================ */
function Manifest() {
  return (
    <section id="manifest">
      <div className="shell">
        <div className="manifest-grid-2">
          <div>
            <span className="eyebrow">01 · Giới Thiệu</span>
            <h2 className="m-title">Không đứng yên trong<br/><span className="red">một định nghĩa.</span></h2>
            <p className="m-body">
              Bắt đầu từ sân khấu ảo thuật năm <b>17 tuổi</b> — tôi học cách kể chuyện và chạm tới khán giả qua từng khoảnh khắc.
              Hôm nay, hành trình ấy đi tiếp qua âm nhạc, điện ảnh và thực hành thôi miên trị liệu.
            </p>
            <p className="m-body" style={{marginTop:18}}>
              Tất cả đều xoay quanh một câu hỏi: <em style={{color:'var(--ink)',fontStyle:'normal',fontWeight:500}}>làm sao để chạm tới người khác một cách chân thật nhất?</em>
            </p>

            <div className="m-stats">
              <div className="m-stat"><div className="num">06</div><div className="lab">Vai trò song hành</div></div>
              <div className="m-stat"><div className="num">11<span>+</span></div><div className="lab">Năm trên sân khấu</div></div>
              <div className="m-stat"><div className="num">8M<span>+</span></div><div className="lab">Lượt nghe ca khúc đầu tay</div></div>
            </div>
          </div>

          <div className="portrait-wrap">
            <div className="portrait-frame">
              <img src="assets/portrait.png" alt="Đỗ Đức Anh — Dee.A" />
              <div className="portrait-overlay" />
              <span className="portrait-tag tl">FRAME · 01</span>
              <span className="portrait-tag tr">DEE.A</span>
              <span className="portrait-tag bl">ĐỖ ĐỨC ANH</span>
              <span className="portrait-tag br">SAIGON · VN</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   DISCIPLINES — horizontal swipe carousel
   ============================================================ */
function Disciplines() {
  const items = [
    { en: 'ACTING', vi: 'Diễn Xuất', n: '01', since: 'Hiện tại', desc: 'Điện ảnh — truyền hình — web series. Sống trọn vẹn trong từng vai diễn, không biểu diễn nó.', ico: '◐' },
    { en: 'SONGWRITING', vi: 'Sáng Tác', n: '02', since: '2014', desc: 'Tự viết — tự hát. Bộ tác phẩm cá nhân, gắn liền với từng câu chuyện riêng.', ico: '✎' },
    { en: 'MAGIC', vi: 'Ảo Thuật', n: '03', since: '2011', desc: 'Khởi nguồn — sân khấu chuyên nghiệp từ năm 17 tuổi. Nền tảng cảm xúc và sự hiện diện.', ico: '✦' },
    { en: 'VOCAL', vi: 'Ca Hát', n: '04', since: '2013', desc: 'Hát live — không ngừng trau dồi kỹ thuật, sắc thái và cá tính nghệ thuật riêng.', ico: '♪' },
    { en: 'INSTRUMENT', vi: 'Nhạc Cụ', n: '05', since: '2012', desc: 'Đệm hát — phối khí. Âm nhạc sống là nền tảng đi cùng mọi vai trò biểu diễn.', ico: '♫' },
    { en: 'HYPNOTHERAPY', vi: 'Thôi Miên Trị Liệu', n: '06', since: 'Đang thực hành', desc: 'Nghiên cứu và thực hành — trên hành trình trở thành một nhà thôi miên chữa lành.', ico: '◉' },
  ];

  const [pos, setPos] = useState(0);
  const trackRef = useRef(null);
  const N = items.length;
  const visible = 3; // cards visible at once on desktop
  const maxPos = Math.max(0, N - 1);

  const go = (delta) => {
    setPos(p => {
      const next = p + delta;
      if (next < 0) return N - 1;
      if (next > N - 1) return 0;
      return next;
    });
  };

  // touch swipe
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let startX = 0, startY = 0, tracking = false;
    const onTouchStart = (e) => {
      const t = e.touches[0];
      startX = t.clientX; startY = t.clientY; tracking = true;
    };
    const onTouchEnd = (e) => {
      if (!tracking) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        dx < 0 ? go(1) : go(-1);
      }
      tracking = false;
    };
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd);
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  return (
    <section id="disciplines">
      <div className="shell">
        <div className="sec-head">
          <span className="eyebrow">02 · Kỹ Năng</span>
          <h2>Sáu kỹ năng, <span className="red">cùng một nghệ sĩ.</span></h2>
          <p className="sub">Mỗi vai trò đứng riêng đã là một sự nghiệp — cộng lại, đó là cách tôi kể chuyện.</p>
        </div>

        <div className="carousel" ref={trackRef}>
          <div className="carousel-track" style={{ transform: `translateX(calc(-${pos} * (320px + 20px)))` }}>
            {items.map((it, i) => (
              <article key={it.n} className={'disc-card ' + (i === pos ? 'is-active' : '')}>
                <div className="dc-top">
                  <span className="dc-n">{it.n}</span>
                  <span className="dc-since">{it.since}</span>
                </div>
                <div className="dc-icon">{it.ico}</div>
                <h3>{it.vi}</h3>
                <span className="dc-en">{it.en}</span>
                <p>{it.desc}</p>
              </article>
            ))}
          </div>

          <div className="carousel-ctrl">
            <button className="cc-btn" onClick={() => go(-1)} aria-label="Trước">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 2L4 7l5 5"/></svg>
            </button>
            <div className="cc-pips">
              {items.map((_, i) => (
                <button key={i} className={'cc-pip ' + (i === pos ? 'on' : '')} onClick={() => setPos(i)} aria-label={`Card ${i+1}`} />
              ))}
            </div>
            <button className="cc-btn" onClick={() => go(1)} aria-label="Sau">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 2l5 5-5 5"/></svg>
            </button>
            <span className="cc-counter">{String(pos + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   FILMOGRAPHY — production-ready copy
   ============================================================ */
function Filmography() {
  return (
    <section id="filmography">
      <div className="shell">
        <div className="sec-head">
          <span className="eyebrow">03 · Dự Án Diễn Xuất</span>
          <h2>Trên màn ảnh — <span className="red">điện ảnh tới web series.</span></h2>
          <p className="sub">Một số dự án đã tham gia, trải dài từ phim chiếu rạp tới phim truyền hình và series digital.</p>
        </div>
        <div className="film-table">
          <div className="film-row row-head">
            <span>Năm</span><span>Dự án</span><span>Định dạng</span><span>Hạng mục</span>
          </div>
          {DATA.films.map((f, i) => (
            <div className="film-row" key={i}>
              <span className="yr">{f.yr}</span>
              <span className="title">{f.title}<small>{f.sub}</small></span>
              <span className="kind">{f.kind}</span>
              <span className={'tag ' + (f.tag === 'FEATURED' ? 'feat' : '')}>{f.tag}</span>
            </div>
          ))}
        </div>
        <p className="film-foot">
          + nhiều dự án khác · casting sheet đầy đủ có sẵn theo yêu cầu
        </p>
      </div>
    </section>
  );
}

/* ============================================================
   SONIC ARCHIVE — music
   ============================================================ */
function Sonic() {
  return (
    <section id="music">
      <div className="shell">
        <div className="sec-head">
          <span className="eyebrow">04 · Âm Nhạc</span>
          <h2>Âm nhạc — <span className="red">tự viết, tự hát.</span></h2>
          <p className="sub">Bộ tác phẩm cá nhân và những sân khấu đã đứng cùng các nghệ sĩ hàng đầu Việt Nam.</p>
        </div>
        <div className="music-grid">
          <div>
            <div className="music-label">Sáng tác cá nhân</div>
            <div className="track-list">
              {DATA.tracks.map((t, i) => (
                <div className={'track ' + (t.feat ? 'feat' : '')} key={i}>
                  <div className="play" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.5v11l9-5.5L3 1.5z" /></svg>
                  </div>
                  <div className="title">
                    <div className="n">
                      {t.n}
                      {t.feat ? <span className="hit-tag">★ HIT</span> : null}
                    </div>
                    <div className="m">{t.m}</div>
                  </div>
                  <div className="views">{t.feat ? <><b>{t.v}</b> · plays</> : t.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="collab-card">
              <div className="music-label">Đã hợp tác cùng</div>
              <h3 className="collab-h">Các nghệ sĩ trên cùng sân khấu</h3>
              <div className="chips">
                {DATA.collabs.map((c, i) => <span className="chip" key={i}>{c}</span>)}
                <span className="chip" style={{borderStyle:'dashed', opacity:.7}}>+ nhiều nghệ sĩ khác</span>
              </div>
              <div className="milestone">
                <div className="ms-eyebrow">★ Cột mốc</div>
                <div className="ms-title">“Trưởng Thành”</div>
                <div className="ms-body">Ca khúc đầu tay tự sáng tác — vượt mốc <b>8.000.000</b> lượt nghe.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   BRANDS — marquee with local logo files
   ============================================================ */
const LOGO_FILES = {
  'Sony':       'company logo/sony logo.png',
  'Toyota':     'company logo/toyota logo.png',
  'VinFast':    'company logo/VinFast Logo.png',
  'Volkswagen': 'company logo/Volkswagen logo.png',
  'Suzuki':     'company logo/Suzuki logo.png',
  'Yamaha':     'company logo/Yamaha Logo.svg',
  'Omo':        'company logo/omo logo.png',
  'Knorr':      'company logo/Knorr logo.png',
  'Mirinda':    'company logo/Mirinda logo.png',
  'Rockstar':   'company logo/rockstar logo.png',
  'Bia Hà Nội': 'company logo/bia ha noi (habeco) logo.webp',
  'Bia Sài Gòn':'company logo/bia saigon logo.png',
  'Bia Huda':   'company logo/bia Huda logo.webp',
  'PNJ':        'company logo/pnj logo.webp',
  'Chubb':      'company logo/Chubb logo.png',
};

function BrandLogo({ name }) {
  const [err, setErr] = React.useState(false);
  const src = LOGO_FILES[name];
  const fallback = { fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 22, letterSpacing: '-.01em', color: '#fff', whiteSpace: 'nowrap' };
  if (src && !err) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setErr(true)}
        style={{ width: 72, height: 72, objectFit: 'contain', display: 'block' }}
      />
    );
  }
  return <span style={fallback}>{name}</span>;
}

function Brands() {
  const list = DATA.brands;
  const loop = [...list, ...list, ...list];

  return (
    <section id="brands">
      <div className="shell">
        <div className="sec-head center">
          <span className="eyebrow">05 · Hợp Tác Thương Mại</span>
          <h2>Đã hợp tác cùng <span className="red">các nhãn hàng lớn.</span></h2>
          <p className="sub">Từ ô tô, đồ uống đến FMCG — đồng hành cùng các thương hiệu trong và ngoài nước qua các chiến dịch TVC.</p>
        </div>
      </div>

      <div className="marquee">
        <div className="marquee-fade left" />
        <div className="marquee-fade right" />
        <div className="marquee-track">
          {loop.map((b, i) => (
            <div className="brand-cell" key={i} title={`${b.n} · ${b.k}`}>
              <BrandLogo name={b.n} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   SIGNAL — contact
   ============================================================ */
function Signal() {
  return (
    <section id="signal">
      <div className="shell">
        <div className="signal-card">
          <span className="eyebrow">06 · Liên Hệ</span>
          <h2 className="signal-h">
            Một vai diễn,<br />
            một bài hát,<br />
            <span className="red">một dự án.</span>
          </h2>
          <p className="signal-p">
            Casting, đặt show, dự án nhạc, TVC hay một câu chuyện cần kể — gửi đến đúng kênh và tôi sẽ phản hồi sớm nhất có thể.
          </p>

          <div className="signal-grid">
            <div>
              <div className="l">Phone · Zalo</div>
              <div className="v"><a href="tel:+84989444747">+84 989 444 747</a></div>
            </div>
            <div>
              <div className="l">Email · Booking</div>
              <div className="v"><a href="mailto:iamducanhartist@gmail.com">iamducanhartist@gmail.com</a></div>
            </div>
            <div>
              <div className="l">Nghệ danh</div>
              <div className="v">Dee.A</div>
            </div>
          </div>

          <div className="signal-cta">
            <a href="mailto:iamducanhartist@gmail.com" className="btn primary">
              Gửi brief <span className="arr">→</span>
            </a>
            <a href="tel:+84989444747" className="btn ghost">
              Gọi trực tiếp <span className="arr">↗</span>
            </a>
          </div>
        </div>

        <footer>
          <div className="footer-row">
            <span>© {new Date().getFullYear()} · ĐỖ ĐỨC ANH (DEE.A) · ALL ROLES RESERVED</span>
            <span>SAIGON / VN · MADE WITH CARE</span>
          </div>
        </footer>
      </div>
    </section>
  );
}

/* ============================================================
   APP
   ============================================================ */
function App() {
  const [step, setStep] = useState(0);
  const N = DATA.roles.length;
  const advance = useCallback(() => setStep(s => s + 1), []);
  const reverse = useCallback(() => setStep(s => s - 1), []);

  useEffect(() => {
    const id = setInterval(advance, 2000);
    return () => clearInterval(id);
  }, [advance]);

  return (
    <>
      <Hero step={step} advance={advance} reverse={reverse} />
      <Manifest />
      <Disciplines />
      <Filmography />
      <Sonic />
      <Brands />
      <Signal />
    </>
  );
}

ReactDOM.createRoot(document.getElementById('app')).render(<App />);
