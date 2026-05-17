import React, { useState, useRef, useCallback } from 'react';
import {
  Sun, Moon, Grid, BookOpen, Heart, MessageCircle,
  Plus, Download, Share2, ChevronLeft, Sliders,
  Contrast, Droplets, Zap, Thermometer, Wind,
  X, Check, Camera, Bookmark, Search, MoreHorizontal
} from 'lucide-react';
import './App.css';

// ── PROFILE DATA ─────────────────────────────────────────────────────────────
const PROFILE = {
  name: 'caroline',
  username: 'rlliine',
  bio: '?¿?',
  avatar: '/avatar.jpg', // coloque a imagem como avatar.jpg na pasta public/
  followers: 1284,
  following: 312,
};

// ── FILTERS ──────────────────────────────────────────────────────────────────
const FILTERS = [
  { id: 'none',   label: 'Nenhum',  css: 'none' },
  { id: 'a4',     label: 'A4',      css: 'contrast(1.1) brightness(1.05) saturate(0.85)' },
  { id: 'a6',     label: 'A6',      css: 'contrast(1.05) brightness(1.1) saturate(1.2) hue-rotate(-5deg)' },
  { id: 'b1',     label: 'B1',      css: 'grayscale(1)' },
  { id: 'b5',     label: 'B5',      css: 'grayscale(0.6) contrast(1.15)' },
  { id: 'c1',     label: 'C1',      css: 'sepia(0.3) contrast(1.1) brightness(1.05)' },
  { id: 'f2',     label: 'F2',      css: 'contrast(1.2) brightness(0.95) saturate(1.3)' },
  { id: 'g3',     label: 'G3',      css: 'sepia(0.5) brightness(1.05) saturate(0.9)' },
  { id: 'hb1',    label: 'HB1',     css: 'brightness(1.1) contrast(0.95) saturate(0.8)' },
  { id: 'hb2',    label: 'HB2',     css: 'brightness(1.15) contrast(0.9) saturate(0.75) sepia(0.1)' },
  { id: 'j2',     label: 'J2',      css: 'contrast(1.3) saturate(1.4) brightness(0.95)' },
  { id: 'k1',     label: 'K1',      css: 'sepia(0.4) contrast(1.05) brightness(1.0) saturate(0.85)' },
  { id: 'm3',     label: 'M3',      css: 'hue-rotate(15deg) saturate(1.3) contrast(1.1)' },
  { id: 'p5',     label: 'P5',      css: 'brightness(1.1) saturate(1.5) contrast(1.05)' },
  { id: 'q1',     label: 'Q1',      css: 'contrast(1.2) brightness(1.0) saturate(0.6) sepia(0.2)' },
  { id: 't1',     label: 'T1',      css: 'brightness(1.05) contrast(1.1) sepia(0.2) saturate(0.9)' },
];

// ── INITIAL POSTS ─────────────────────────────────────────────────────────────
const SAMPLE_POSTS = [
  { id: 1, src: '/foto1.jpg', color: '#c9b8a8', filter: 'a4', likes: 248, saved: false, liked: false, caption: '' },
  { id: 2, src: '/foto2.jpg', color: '#8fa8b4', filter: 'b1', likes: 183, saved: false, liked: false, caption: '' },
  { id: 3, src: '/foto3.jpg', color: '#b4a89e', filter: 'f2', likes: 312, saved: false, liked: false, caption: '' },
  { id: 4, src: '/foto4.jpg', color: '#a4b89e', filter: 'none', likes: 97,  saved: false, liked: false, caption: '' },
  { id: 5, src: '/foto5.jpg', color: '#c4aec8', filter: 'k1', likes: 421, saved: false, liked: false, caption: '' },
  { id: 6, src: '/foto6.jpg', color: '#b8c4a8', filter: 'hb2', likes: 156, saved: false, liked: false, caption: '' },
];

// ── HELPERS ───────────────────────────────────────────────────────────────────
function buildFilter(filterId, edits) {
  const base = FILTERS.find(f => f.id === filterId)?.css || 'none';
  const editStr = [
    `brightness(${edits.brightness / 100})`,
    `contrast(${edits.contrast / 100})`,
    `saturate(${edits.saturation / 100})`,
    `blur(${edits.clarity < 100 ? (100 - edits.clarity) * 0.02 : 0}px)`,
    `sepia(${edits.warmth > 100 ? (edits.warmth - 100) * 0.004 : 0})`,
    edits.fade > 0 ? `opacity(${1 - edits.fade * 0.003})` : '',
  ].filter(Boolean).join(' ');

  return base === 'none' ? editStr : `${base} ${editStr}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// EDITOR MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function EditorModal({ image, onSave, onCancel, dark }) {
  const [activeTab, setActiveTab] = useState('filters');
  const [selectedFilter, setSelectedFilter] = useState('none');
  const [edits, setEdits] = useState({
    brightness: 100, contrast: 100, saturation: 100,
    clarity: 100, warmth: 100, fade: 0,
    highlights: 0, shadows: 0, grain: 0,
  });
  const [caption, setCaption] = useState('');

  const filterStyle = buildFilter(selectedFilter, edits);

  const TOOLS = [
    { key: 'brightness', label: 'Brilho', icon: Sun,         min: 50, max: 150, step: 1 },
    { key: 'contrast',   label: 'Contraste', icon: Contrast, min: 50, max: 150, step: 1 },
    { key: 'saturation', label: 'Saturação', icon: Droplets, min: 0,  max: 200, step: 1 },
    { key: 'clarity',    label: 'Claridade', icon: Zap,      min: 0,  max: 150, step: 1 },
    { key: 'warmth',     label: 'Quente',    icon: Thermometer, min: 50, max: 150, step: 1 },
    { key: 'fade',       label: 'Fade',      icon: Wind,     min: 0,  max: 60,  step: 1 },
    { key: 'grain',      label: 'Grão',      icon: Camera,   min: 0,  max: 100, step: 1 },
  ];

  return (
    <div className="modal-overlay">
      <div className={`editor-modal ${dark ? 'dark' : 'light'}`}>
        {/* Header */}
        <div className="editor-header">
          <button className="icon-btn" onClick={onCancel}><X size={20} /></button>
          <span className="editor-title">Editar Foto</span>
          <button className="icon-btn accent" onClick={() => onSave({ src: image, filter: selectedFilter, edits, caption })}>
            <Check size={20} />
          </button>
        </div>

        {/* Preview */}
        <div className="editor-preview-wrap">
          <div className="editor-preview" style={{ position: 'relative' }}>
            {image ? (
              <img
                src={image}
                alt="preview"
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  filter: filterStyle,
                  opacity: edits.grain > 0 ? 1 : 1,
                }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', background: '#888', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                Prévia da Foto
              </div>
            )}
            {edits.grain > 0 && (
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                opacity: edits.grain * 0.003,
                mixBlendMode: 'overlay',
              }} />
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="editor-tabs">
          {['filters', 'tools', 'caption'].map(t => (
            <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t === 'filters' ? 'Filtros' : t === 'tools' ? 'Editar' : 'Legenda'}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="editor-content">
          {activeTab === 'filters' && (
            <div className="filters-scroll">
              {FILTERS.map(f => (
                <button
                  key={f.id}
                  className={`filter-thumb ${selectedFilter === f.id ? 'selected' : ''}`}
                  onClick={() => setSelectedFilter(f.id)}
                >
                  <div className="filter-thumb-img" style={{
                    background: image ? undefined : '#a0a0a0',
                    filter: f.css,
                    overflow: 'hidden',
                  }}>
                    {image ? (
                      <img src={image} alt={f.label} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: f.css }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg,#c9b8a8,#8fa8b4)`, filter: f.css }} />
                    )}
                  </div>
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="tools-list">
              {TOOLS.map(({ key, label, icon: Icon, min, max, step }) => (
                <div key={key} className="tool-row">
                  <div className="tool-label">
                    <Icon size={15} />
                    <span>{label}</span>
                  </div>
                  <input
                    type="range" min={min} max={max} step={step}
                    value={edits[key]}
                    onChange={e => setEdits(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                    className="tool-slider"
                  />
                  <span className="tool-val">{edits[key]}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'caption' && (
            <div className="caption-wrap">
              <textarea
                className="caption-input"
                placeholder="Adicione uma legenda..."
                value={caption}
                onChange={e => setCaption(e.target.value)}
                rows={4}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// POST DETAIL MODAL
// ═══════════════════════════════════════════════════════════════════════════════
function PostDetail({ post, onClose, onLike, onSave, dark }) {
  const filterStyle = post.edits
    ? buildFilter(post.filter, post.edits)
    : FILTERS.find(f => f.id === post.filter)?.css || 'none';

  const handleDownload = () => {
    if (!post.src) return;
    const a = document.createElement('a');
    a.href = post.src;
    a.download = `anacaroline_${post.id}.jpg`;
    a.click();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`post-detail ${dark ? 'dark' : 'light'}`} onClick={e => e.stopPropagation()}>
        <div className="post-detail-header">
          <button className="icon-btn" onClick={onClose}><ChevronLeft size={22} /></button>
          <button className="icon-btn" onClick={handleDownload}><Download size={20} /></button>
        </div>

        <div className="post-detail-img">
          {post.src ? (
            <img src={post.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: filterStyle }} />
          ) : (
            <div style={{ width: '100%', height: '100%', background: post.color, filter: filterStyle }} />
          )}
        </div>

        <div className="post-detail-actions">
          <div className="post-actions-left">
            <button className={`action-btn ${post.liked ? 'liked' : ''}`} onClick={() => onLike(post.id)}>
              <Heart size={22} fill={post.liked ? 'currentColor' : 'none'} />
              <span>{post.likes}</span>
            </button>
            <button className={`action-btn ${post.saved ? 'saved' : ''}`} onClick={() => onSave(post.id)}>
              <Bookmark size={22} fill={post.saved ? 'currentColor' : 'none'} />
            </button>
          </div>
          <button className="action-btn">
            <Share2 size={22} />
          </button>
        </div>

        {post.caption && <p className="post-caption"><strong>anacxroline</strong> {post.caption}</p>}

        <div className="post-filter-badge">{FILTERS.find(f => f.id === post.filter)?.label}</div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [dark, setDark] = useState(true);
  const [posts, setPosts] = useState(SAMPLE_POSTS);
  const [tab, setTab] = useState('grid'); // 'grid' | 'journal'
  const [editorImage, setEditorImage] = useState(null);
  const [detailPost, setDetailPost] = useState(null);
  const fileRef = useRef();

  const openFilePicker = () => fileRef.current.click();

  const onFileChange = useCallback((e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setEditorImage(url);
    e.target.value = '';
  }, []);

  const onSaveEdit = (edited) => {
    const newPost = {
      id: Date.now(),
      src: edited.src,
      color: '#888',
      filter: edited.filter,
      edits: edited.edits,
      caption: edited.caption,
      likes: 0,
      saved: false,
      liked: false,
    };
    setPosts(prev => [newPost, ...prev]);
    setEditorImage(null);
  };

  const toggleLike = (id) => {
    setPosts(prev => prev.map(p =>
      p.id === id ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p
    ));
    if (detailPost?.id === id) {
      setDetailPost(prev => ({ ...prev, liked: !prev.liked, likes: prev.liked ? prev.likes - 1 : prev.likes + 1 }));
    }
  };

  const toggleSave = (id) => {
    setPosts(prev => prev.map(p => p.id === id ? { ...p, saved: !p.saved } : p));
    if (detailPost?.id === id) setDetailPost(prev => ({ ...prev, saved: !prev.saved }));
  };

  const savedPosts = posts.filter(p => p.saved);

  return (
    <div className={`app ${dark ? 'dark' : 'light'}`}>
      {/* ── TOP NAV ── */}
      <header className="top-nav">
        <button className="icon-btn" onClick={() => setDark(d => !d)}>
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <span className="app-logo">VSCO</span>
        <button className="icon-btn"><Search size={20} /></button>
      </header>

      {/* ── PROFILE ── */}
      <section className="profile-section">
        <div className="avatar-ring">
          <img
            src={PROFILE.avatar}
            alt={PROFILE.name}
            className="avatar-img"
            onError={e => {
              e.target.style.display = 'none';
              e.target.parentElement.querySelector('.avatar-fallback').style.display = 'flex';
            }}
          />
          <div className="avatar-fallback" style={{ display: 'none' }}>AC</div>
        </div>
        <div className="profile-info">
          <h1 className="profile-name">{PROFILE.name}</h1>
          <p className="profile-username">@{PROFILE.username}</p>
          <p className="profile-bio">{PROFILE.bio}</p>
          <div className="profile-stats">
            <div className="stat"><span className="stat-num">{posts.length}</span><span className="stat-label">posts</span></div>
            <div className="stat"><span className="stat-num">{PROFILE.followers.toLocaleString()}</span><span className="stat-label">seguidores</span></div>
            <div className="stat"><span className="stat-num">{PROFILE.following}</span><span className="stat-label">seguindo</span></div>
          </div>
        </div>
      </section>

      {/* ── TABS ── */}
      <div className="tabs-bar">
        <button className={`tab-nav ${tab === 'grid' ? 'active' : ''}`} onClick={() => setTab('grid')}>
          <Grid size={18} />
        </button>
        <button className={`tab-nav ${tab === 'journal' ? 'active' : ''}`} onClick={() => setTab('journal')}>
          <BookOpen size={18} />
        </button>
        <button className={`tab-nav ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>
          <Bookmark size={18} />
        </button>
      </div>

      {/* ── GRID ── */}
      {(tab === 'grid' || tab === 'saved') && (
        <div className="photo-grid">
          {(tab === 'saved' ? savedPosts : posts).map(post => {
            const css = post.edits
              ? buildFilter(post.filter, post.edits)
              : FILTERS.find(f => f.id === post.filter)?.css || 'none';
            return (
              <button key={post.id} className="grid-item" onClick={() => setDetailPost(post)}>
                {post.src ? (
                  <img src={post.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: css, display: 'block' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', background: post.color, filter: css }} />
                )}
                {post.liked && <Heart size={12} className="grid-heart" fill="white" color="white" />}
              </button>
            );
          })}
          {tab === 'saved' && savedPosts.length === 0 && (
            <div className="empty-state">
              <Bookmark size={40} />
              <p>Nenhuma foto salva ainda</p>
            </div>
          )}
        </div>
      )}

      {/* ── JOURNAL ── */}
      {tab === 'journal' && (
        <div className="journal-view">
          {posts.map(post => {
            const css = post.edits
              ? buildFilter(post.filter, post.edits)
              : FILTERS.find(f => f.id === post.filter)?.css || 'none';
            return (
              <div key={post.id} className="journal-entry">
                <div className="journal-img">
                  {post.src ? (
                    <img src={post.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: css }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: post.color, filter: css }} />
                  )}
                </div>
                <div className="journal-meta">
                  <div className="journal-actions">
                    <button className={`action-btn ${post.liked ? 'liked' : ''}`} onClick={() => toggleLike(post.id)}>
                      <Heart size={18} fill={post.liked ? 'currentColor' : 'none'} /> {post.likes}
                    </button>
                    <button className={`action-btn ${post.saved ? 'saved' : ''}`} onClick={() => toggleSave(post.id)}>
                      <Bookmark size={18} fill={post.saved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  {post.caption && <p className="journal-caption"><strong>anacxroline</strong> {post.caption}</p>}
                  <span className="filter-tag">{FILTERS.find(f => f.id === post.filter)?.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── FAB ── */}
      <button className="fab" onClick={openFilePicker}>
        <Plus size={28} />
      </button>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onFileChange} />

      {/* ── EDITOR ── */}
      {editorImage && (
        <EditorModal
          image={editorImage}
          dark={dark}
          onSave={onSaveEdit}
          onCancel={() => setEditorImage(null)}
        />
      )}

      {/* ── POST DETAIL ── */}
      {detailPost && (
        <PostDetail
          post={detailPost}
          dark={dark}
          onClose={() => setDetailPost(null)}
          onLike={toggleLike}
          onSave={toggleSave}
        />
      )}
    </div>
  );
}
