import { useEffect, useMemo, useState, type FormEvent, type CSSProperties } from 'react';
import {
  Activity, ArrowLeft, ArrowRight, Award, BarChart3, BookOpen, Check, CheckCircle2,
  ChevronRight, CircleHelp, Coins, Compass, Crown, Flame, GraduationCap, Heart,
  Home, Lock, LogOut, Map as MapIcon, Menu, Package, Play, RotateCcw, Search, Shield,
  Sparkles, Star, Target, Trophy, X, Zap
} from 'lucide-react';
import { allStages, questionById, shopItems, stageById, worlds } from './data';
import { loadPlayer, resetPlayer, savePlayer } from './storage';
import type { GameSession, HistoryItem, PlayerState, Question, SessionAnswer, Stage } from './types';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type View = 'home' | 'map' | 'quests' | 'archive' | 'analytics' | 'inventory' | 'profile' | 'game' | 'result';
interface GameResult {
  stageId: string;
  stageTitle: string;
  correct: number;
  total: number;
  passed: boolean;
  firstClear: boolean;
  coins: number;
  xp: number;
  reviewTopics: string[];
}

const navItems = [
  { id: 'home' as View, label: 'Tổng quan', icon: Home },
  { id: 'map' as View, label: 'Bản đồ thế giới', icon: MapIcon },
  { id: 'quests' as View, label: 'Nhiệm vụ', icon: Target },
  { id: 'archive' as View, label: 'Thư viện tri thức', icon: BookOpen },
  { id: 'analytics' as View, label: 'Phân tích học tập', icon: BarChart3 },
  { id: 'inventory' as View, label: 'Túi đồ', icon: Package },
  { id: 'profile' as View, label: 'Hồ sơ', icon: Award }
];

const kindLabel: Record<string, string> = {
  normal: 'Nhiệm vụ khám phá',
  challenge: 'Thử thách vận dụng',
  puzzle: 'Màn giải đố',
  boss: 'Boss Battle'
};

function levelInfo(totalExp: number) {
  let remaining = totalExp;
  let level = 1;
  let needed = 100;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 100 + (level - 1) * 75;
  }
  return { level, current: remaining, needed, percent: Math.min(100, (remaining / needed) * 100) };
}

function normalizeAnswer(value: string) {
  return value.trim().toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '')
    .replace(',', '.');
}

function evaluateAnswer(question: Question, value: string) {
  if (question.kind === 'short') return normalizeAnswer(value) === normalizeAnswer(question.answer);
  return value === question.answer;
}

function todayKey() {
  const date = new Date();
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
}

function getTodayHistory(history: HistoryItem[]) {
  return history.filter(item => new Date(item.at).toDateString() === new Date().toDateString());
}

function getWeekStart() {
  const date = new Date();
  const day = date.getDay();
  date.setDate(date.getDate() - ((day + 6) % 7));
  date.setHours(0, 0, 0, 0);
  return date;
}

function App() {
  const [player, setPlayer] = useState<PlayerState>(() => loadPlayer());
  const [view, setView] = useState<View>(player.profile ? 'home' : 'home');
  const [nameInput, setNameInput] = useState('');
  const [selectedWorld, setSelectedWorld] = useState('math');
  const [session, setSession] = useState<GameSession | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [notice, setNotice] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (player.profile) savePlayer(player);
  }, [player]);

  const level = levelInfo(player.exp);
  const todayHistory = useMemo(() => getTodayHistory(player.history), [player.history]);
  const todayClears = player.clears.filter(item => new Date(item.at).toDateString() === new Date().toDateString()).length;
  const todayCorrect = todayHistory.filter(item => item.correct).length;
  const wrongQuestionIds = useMemo(() => Array.from(new Set(
    player.history.filter(item => !item.correct).map(item => item.questionId)
  )), [player.history]);
  const wrongQuestions = wrongQuestionIds.map(id => questionById.get(id)).filter((item): item is Question => Boolean(item));

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2600);
  };

  const createProfile = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = nameInput.trim().slice(0, 20);
    if (cleanName.length < 2) {
      showNotice('Tên nhân vật cần có ít nhất 2 ký tự.');
      return;
    }
    setPlayer(current => ({ ...current, profile: { name: cleanName, avatar: '🧭' } }));
    setView('home');
  };

  const canOpenStage = (stage: Stage) => !stage.unlockAfter || player.completed.includes(stage.unlockAfter);

  const startStage = (stage: Stage) => {
    if (!canOpenStage(stage)) {
      showNotice('Hoàn thành màn trước để mở khóa thử thách này.');
      return;
    }
    setResult(null);
    setSession({
      stageId: stage.id,
      questions: stage.questions,
      index: 0,
      answers: [],
      value: '',
      submitted: false,
      currentCorrect: false,
      hintVisible: false,
      hintUsed: false,
      startedAt: Date.now()
    });
    setView('game');
  };

  const startReview = () => {
    if (wrongQuestions.length === 0) {
      showNotice('Thư viện ôn tập đang trống. Hãy hoàn thành một màn để bắt đầu.');
      return;
    }
    const selected = wrongQuestions.slice(0, 10);
    setResult(null);
    setSession({
      stageId: 'review',
      questions: selected,
      index: 0,
      answers: [],
      value: '',
      submitted: false,
      currentCorrect: false,
      hintVisible: false,
      hintUsed: false,
      startedAt: Date.now()
    });
    setView('game');
  };

  const submitAnswer = () => {
    if (!session || session.submitted) return;
    const question = session.questions[session.index];
    if (!session.value.trim()) {
      showNotice('Chọn hoặc nhập câu trả lời trước đã.');
      return;
    }
    const correct = evaluateAnswer(question, session.value);
    const answer: SessionAnswer = {
      questionId: question.id,
      value: session.value,
      correct,
      hintUsed: session.hintUsed
    };
    const world = worlds.find(item => item.stages.some(stage => stage.id === session.stageId));
    const historyItem: HistoryItem = {
      id: String(Date.now()) + '-' + question.id,
      at: new Date().toISOString(),
      questionId: question.id,
      stageId: session.stageId,
      subjectId: world?.id ?? 'review',
      topic: question.topic,
      correct,
      hintUsed: session.hintUsed
    };
    setPlayer(current => ({
      ...current,
      history: [historyItem, ...current.history].slice(0, 5000)
    }));
    setSession(current => current ? {
      ...current,
      submitted: true,
      currentCorrect: correct,
      answers: [...current.answers, answer]
    } : current);
  };

  const finishSession = (answers: SessionAnswer[]) => {
    if (!session) return;
    const stage = stageById.get(session.stageId);
    const correct = answers.filter(answer => answer.correct).length;
    const total = session.questions.length;
    const passed = session.stageId === 'review' ? true : (correct / Math.max(1, total)) * 100 >= (stage?.passRate ?? 60);
    const firstClear = Boolean(stage && passed && !player.completed.includes(stage.id));
    const coins = firstClear ? (stage?.rewardCoins ?? 0) : 0;
    const xp = firstClear ? (stage?.rewardXp ?? 0) : 0;
    const topics = Array.from(new Set(
      answers.filter(answer => !answer.correct)
        .map(answer => session.questions.find(question => question.id === answer.questionId)?.topic ?? '')
        .filter(Boolean)
    ));

    if (session.stageId !== 'review' && stage) {
      setPlayer(current => ({
        ...current,
        completed: passed && !current.completed.includes(stage.id) ? [...current.completed, stage.id] : current.completed,
        coins: current.coins + (passed && !current.completed.includes(stage.id) ? coins : 0),
        exp: current.exp + (passed && !current.completed.includes(stage.id) ? xp : 0),
        clears: passed && !current.completed.includes(stage.id)
          ? [...current.clears, { stageId: stage.id, at: new Date().toISOString() }]
          : current.clears
      }));
    }

    setResult({
      stageId: session.stageId,
      stageTitle: stage?.title ?? 'Ôn tập tri thức',
      correct,
      total,
      passed,
      firstClear,
      coins,
      xp,
      reviewTopics: topics
    });
    setSession(null);
    setView('result');
  };

  const goNextQuestion = () => {
    if (!session || !session.submitted) return;
    if (session.index < session.questions.length - 1) {
      setSession(current => current ? {
        ...current,
        index: current.index + 1,
        value: '',
        submitted: false,
        currentCorrect: false,
        hintVisible: false,
        hintUsed: false
      } : current);
    } else {
      finishSession(session.answers);
    }
  };

  const claimQuest = (id: string, reward: number) => {
    const key = todayKey() + ':' + id;
    if (player.claimedQuests.includes(key)) return;
    setPlayer(current => ({
      ...current,
      coins: current.coins + reward,
      exp: current.exp + 15,
      claimedQuests: [...current.claimedQuests, key]
    }));
    showNotice('Nhiệm vụ hoàn thành. +' + reward + ' xu và +15 EXP.');
  };

  const buyItem = (id: string, price: number) => {
    if (player.inventory.includes(id)) {
      setPlayer(current => ({ ...current, equipped: id }));
      showNotice('Đã trang bị vật phẩm.');
      return;
    }
    if (player.coins < price) {
      showNotice('Không đủ xu để mua vật phẩm này.');
      return;
    }
    setPlayer(current => ({
      ...current,
      coins: current.coins - price,
      inventory: [...current.inventory, id],
      equipped: id
    }));
    showNotice('Mua vật phẩm thành công.');
  };

  const resetLocalProfile = () => {
    const confirmed = window.confirm('Xóa toàn bộ hồ sơ và tiến trình được lưu trên trình duyệt này?');
    if (!confirmed) return;
    resetPlayer();
    setPlayer({
      profile: null, coins: 120, exp: 0, completed: [], inventory: ['traveler-cloak'],
      equipped: 'traveler-cloak', history: [], clears: [], claimedQuests: [], createdAt: new Date().toISOString()
    });
    setView('home');
    setResult(null);
    setSession(null);
  };

  if (!player.profile) {
    return (
      <div className="welcome-shell">
        <div className="welcome-glow welcome-glow-one" />
        <div className="welcome-glow welcome-glow-two" />
        <div className="welcome-top"><span className="brand-mark"><Sparkles size={18} /></span><span>LEARNING RPG</span><span className="beta-pill">BẢN MVP</span></div>
        <div className="welcome-content">
          <div className="welcome-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> KNOWLEDGE IS YOUR POWER</p>
            <h1>Học để mở khóa<br /><span>cả một thế giới.</span></h1>
            <p className="welcome-description">Mỗi kiến thức là một chìa khóa. Vượt thử thách Toán, Vật lý và Hóa học, tích lũy kinh nghiệm và mở ra những vùng đất mới.</p>
            <div className="welcome-features">
              <div><Compass size={18} /><span>Khám phá 3 thế giới</span></div>
              <div><Trophy size={18} /><span>Vượt ải, nhận thưởng</span></div>
              <div><BookOpen size={18} /><span>Ôn tập theo lỗi sai</span></div>
            </div>
          </div>
          <div className="create-card">
            <div className="create-orb">🧭</div>
            <p className="eyebrow">BẮT ĐẦU HÀNH TRÌNH</p>
            <h2>Tạo nhân vật</h2>
            <p className="muted">Chọn tên hiển thị của nhà thám hiểm.</p>
            <form onSubmit={createProfile}>
              <label htmlFor="hero-name">Tên nhân vật</label>
              <input id="hero-name" value={nameInput} onChange={event => setNameInput(event.target.value)} placeholder="Ví dụ: Minh Anh" maxLength={20} autoFocus />
              <button className="primary-button full-button" type="submit">Bắt đầu phiêu lưu <ArrowRight size={17} /></button>
            </form>
            <p className="privacy-note"><Shield size={13} /> Hồ sơ khách được lưu cục bộ trên trình duyệt này.</p>
          </div>
        </div>
        <div className="welcome-footer">HỌC TẬP CÓ MỤC TIÊU · TIẾN BỘ CÓ DỮ LIỆU · KHÁM PHÁ CÓ PHẦN THƯỞNG</div>
      </div>
    );
  }

  const today = todayKey();
  const quests = [
    { id: 'five-answers', title: 'Khởi động trí não', description: 'Trả lời 5 câu hỏi bất kỳ trong ngày.', progress: todayHistory.length, target: 5, reward: 20, icon: '⚡' },
    { id: 'three-correct', title: 'Chuỗi chính xác', description: 'Trả lời đúng 3 câu hỏi trong ngày.', progress: todayCorrect, target: 3, reward: 25, icon: '🎯' },
    { id: 'clear-stage', title: 'Chinh phục một cửa ải', description: 'Hoàn thành một màn học tập mới.', progress: todayClears, target: 1, reward: 35, icon: '🏆' }
  ];

  const selectedWorldData = worlds.find(world => world.id === selectedWorld) ?? worlds[0];
  const totalStageCount = allStages.length;
  const totalCompleted = player.completed.length;
  const overallProgress = Math.round((totalCompleted / totalStageCount) * 100);
  const nextStage = allStages.find(stage => canOpenStage(stage) && !player.completed.includes(stage.id)) ?? allStages.find(stage => canOpenStage(stage));
  const recentHistory = player.history.slice(0, 6);
  const topicStats = Array.from(player.history.reduce((map, item) => {
    const current = map.get(item.topic) ?? { total: 0, correct: 0 };
    current.total += 1;
    if (item.correct) current.correct += 1;
    map.set(item.topic, current);
    return map;
  }, new Map<string, { total: number; correct: number }>()).entries())
    .map(([topic, value]) => ({ topic, total: value.total, accuracy: Math.round((value.correct / value.total) * 100) }))
    .sort((a, b) => a.accuracy - b.accuracy);

  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const dayItems = player.history.filter(item => new Date(item.at).toDateString() === date.toDateString());
    return {
      day: date.toLocaleDateString('vi-VN', { weekday: 'short' }),
      questions: dayItems.length,
      correct: dayItems.filter(item => item.correct).length
    };
  });

  const sidebar = (
    <aside className="sidebar">
      <div className="sidebar-brand"><div className="brand-mark"><Sparkles size={18} /></div><div><strong>LEARNING RPG</strong><small>THE KNOWLEDGE REALM</small></div></div>
      <div className="side-section-label">HÀNH TRÌNH</div>
      <nav className="side-nav">
        {navItems.map(item => {
          const Icon = item.icon;
          return <button key={item.id} className={'nav-link ' + (view === item.id ? 'active' : '')} onClick={() => { setView(item.id); setResult(null); setSession(null); }}>
            <Icon size={18} strokeWidth={1.8} /><span>{item.label}</span>{item.id === 'archive' && wrongQuestions.length > 0 && <b className="nav-count">{wrongQuestions.length}</b>}
          </button>;
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-mini-card">
          <div className="mini-card-icon"><Flame size={17} /></div>
          <div><strong>{player.clears.length} màn đã vượt</strong><small>Tiếp tục giữ nhịp học tập</small></div>
        </div>
        <button className="sidebar-profile" onClick={() => setView('profile')}>
          <div className="avatar-small">{player.profile!.avatar}</div><div className="sidebar-profile-copy"><strong>{player.profile!.name}</strong><small>Nhà thám hiểm · Lv.{level.level}</small></div><ChevronRight size={16} />
        </button>
      </div>
    </aside>
  );

  const header = (
    <header className="topbar">
      <div className="topbar-breadcrumb"><span>REALM</span><ChevronRight size={14} /><strong>{navItems.find(item => item.id === view)?.label ?? 'Trận đấu'}</strong></div>
      <div className="topbar-actions">
        <div className="resource-pill coins-pill"><span className="coin-icon">✦</span><strong>{player.coins.toLocaleString('vi-VN')}</strong><small>COINS</small></div>
        <div className="resource-pill xp-pill"><Zap size={15} /><strong>{player.exp.toLocaleString('vi-VN')}</strong><small>EXP</small></div>
        <button className="top-avatar" onClick={() => setView('profile')}>{player.profile!.avatar}</button>
      </div>
    </header>
  );

  const pageTitle = (eyebrow: string, title: string, description: string) => (
    <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{description}</p></div></div>
  );

  const progressBar = (percent: number, color?: string) => (
    <div className="progress-track"><div className="progress-fill" style={{ width: Math.max(0, Math.min(100, percent)) + '%', background: color ?? 'linear-gradient(90deg,#8f7cff,#4dcbd0)' }} /></div>
  );

  const renderHome = () => (
    <>
      <section className="welcome-banner">
        <div className="banner-stars">✦　·　✧　　 ·</div>
        <div className="banner-content">
          <p className="eyebrow">THỨC TỈNH NHÀ THÁM HIỂM</p>
          <h1>Chào mừng trở lại, {player.profile?.name}.</h1>
          <p>Mỗi thử thách hôm nay đưa mày đến gần hơn với vùng đất tiếp theo.</p>
          <button className="banner-button" onClick={() => nextStage && startStage(nextStage)}>{nextStage ? 'Tiếp tục hành trình' : 'Xem bản đồ thế giới'} <ArrowRight size={16} /></button>
        </div>
        <div className="banner-illustration"><div className="planet-ring" /><div className="planet-core">✦</div><div className="orbit-dot dot-one" /><div className="orbit-dot dot-two" /><div className="banner-crystal">◇</div></div>
        <div className="banner-index">01 <span>/ 03</span></div>
      </section>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-icon violet"><Zap size={18} /></div><div><small>CẤP ĐỘ</small><strong>Level {level.level}</strong><span>{level.current} / {level.needed} EXP</span></div><div className="stat-side">{progressBar(level.percent)}</div></div>
        <div className="stat-card"><div className="stat-icon gold"><Coins size={18} /></div><div><small>TÀI NGUYÊN</small><strong>{player.coins.toLocaleString('vi-VN')} Coins</strong><span>Dùng cho vật phẩm trang trí</span></div></div>
        <div className="stat-card"><div className="stat-icon cyan"><Trophy size={18} /></div><div><small>TIẾN ĐỘ THẾ GIỚI</small><strong>{totalCompleted}/{totalStageCount} màn</strong><span>{overallProgress}% hành trình hoàn tất</span></div></div>
        <div className="stat-card"><div className="stat-icon orange"><Flame size={18} /></div><div><small>HỌC HÔM NAY</small><strong>{todayHistory.length} câu hỏi</strong><span>{todayCorrect} câu trả lời đúng</span></div></div>
      </div>

      <div className="content-grid home-grid">
        <section className="panel world-panel">
          <div className="panel-heading"><div><p className="eyebrow">CHỌN LỤC ĐỊA</p><h2>Những thế giới đang chờ</h2></div><button className="text-button" onClick={() => setView('map')}>Bản đồ đầy đủ <ArrowRight size={15} /></button></div>
          <div className="world-card-grid">
            {worlds.map(world => {
              const done = world.stages.filter(stage => player.completed.includes(stage.id)).length;
              const percent = Math.round((done / world.stages.length) * 100);
              return <button key={world.id} className="world-card" style={{ '--world-accent': world.accent } as CSSProperties} onClick={() => { setSelectedWorld(world.id); setView('map'); }}>
                <div className="world-card-top"><span className="world-emblem">{world.icon}</span><span className="world-status">{percent === 100 ? 'ĐÃ CHINH PHỤC' : done ? 'ĐANG KHÁM PHÁ' : 'CHƯA KHÁM PHÁ'}</span></div>
                <h3>{world.title}</h3><p>{world.subtitle}</p>
                <div className="world-card-progress"><span>{done}/{world.stages.length} màn hoàn thành</span><strong>{percent}%</strong></div>
                {progressBar(percent, world.accent)}
              </button>;
            })}
          </div>
        </section>
        <section className="panel quest-panel">
          <div className="panel-heading"><div><p className="eyebrow">NHIỆM VỤ HẰNG NGÀY</p><h2>Việc cần làm hôm nay</h2></div><span className="date-chip">{new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}</span></div>
          <div className="quest-list compact">
            {quests.map(quest => {
              const claimed = player.claimedQuests.includes(today + ':' + quest.id);
              const done = quest.progress >= quest.target;
              return <div className="quest-row" key={quest.id}><div className="quest-emoji">{quest.icon}</div><div className="quest-row-main"><strong>{quest.title}</strong><small>{quest.description}</small>{progressBar((quest.progress / quest.target) * 100)}</div><div className="quest-reward"><span>+{quest.reward} ✦</span><button disabled={!done || claimed} onClick={() => claimQuest(quest.id, quest.reward)}>{claimed ? 'Đã nhận' : done ? 'Nhận' : quest.progress + '/' + quest.target}</button></div></div>;
            })}
          </div>
          <button className="subtle-button full-button" onClick={() => setView('quests')}>Xem tất cả nhiệm vụ <ChevronRight size={15} /></button>
        </section>
      </div>

      <div className="content-grid lower-grid">
        <section className="panel">
          <div className="panel-heading"><div><p className="eyebrow">DẤU VẾT HÀNH TRÌNH</p><h2>Hoạt động gần đây</h2></div><button className="icon-button" onClick={() => setView('analytics')}><ArrowRight size={17} /></button></div>
          {recentHistory.length ? <div className="activity-list">{recentHistory.map(item => <div className="activity-item" key={item.id}><span className={'activity-dot ' + (item.correct ? 'success' : 'error')}>{item.correct ? <Check size={13} /> : <X size={13} />}</span><div><strong>{item.topic}</strong><small>{worlds.find(world => world.id === item.subjectId)?.title ?? 'Ôn tập'} · {new Date(item.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</small></div><span className={'activity-status ' + (item.correct ? 'good' : 'bad')}>{item.correct ? 'Chính xác' : 'Cần ôn tập'}</span></div>)}</div> : <div className="empty-state small-empty"><BookOpen size={24} /><strong>Chưa có hoạt động</strong><span>Hoàn thành một nhiệm vụ để bắt đầu ghi nhận tiến trình.</span></div>}
        </section>
        <section className="panel recommendation-panel">
          <div className="panel-heading"><div><p className="eyebrow">GỢI Ý HỌC TẬP</p><h2>Bước tiếp theo</h2></div><span className="recommend-icon"><Sparkles size={17} /></span></div>
          {wrongQuestions.length > 0 ? <><div className="recommend-visual">📚</div><h3>Ôn lại những điểm còn vướng</h3><p className="muted">Có {wrongQuestions.length} câu hỏi đang được lưu trong thư viện ôn tập. Làm lại để củng cố kiến thức.</p><button className="primary-button full-button" onClick={startReview}>Bắt đầu ôn tập <ArrowRight size={16} /></button></> : <><div className="recommend-visual">🗺️</div><h3>Khám phá vùng đất đầu tiên</h3><p className="muted">Bắt đầu một màn học tập để hệ thống có dữ liệu đề xuất nội dung phù hợp.</p><button className="primary-button full-button" onClick={() => nextStage && startStage(nextStage)}>Vào màn chơi <Play size={16} /></button></>}
        </section>
      </div>
    </>
  );

  const renderMap = () => (
    <>
      {pageTitle('WORLD ATLAS', 'Bản đồ thế giới', 'Chọn một vùng đất, hoàn thành thử thách và mở khóa hành trình tiếp theo.')}
      <div className="world-selector">
        {worlds.map(world => <button key={world.id} onClick={() => setSelectedWorld(world.id)} className={'world-selector-card ' + (selectedWorld === world.id ? 'selected' : '')} style={{ '--world-accent': world.accent } as CSSProperties}><span>{world.icon}</span><div><strong>{world.title}</strong><small>{world.stages.filter(stage => player.completed.includes(stage.id)).length}/{world.stages.length} màn đã vượt</small></div>{selectedWorld === world.id && <CheckCircle2 size={17} />}</button>)}
      </div>
      <section className="map-world-hero" style={{ '--world-accent': selectedWorldData.accent } as CSSProperties}>
        <div className="map-world-copy"><span className="world-emblem large">{selectedWorldData.icon}</span><p className="eyebrow">WORLD {worlds.findIndex(item => item.id === selectedWorld) + 1} · EXPLORATION ZONE</p><h2>{selectedWorldData.title}</h2><p>{selectedWorldData.subtitle}</p><div className="map-world-meta"><span><MapIcon size={14} /> {selectedWorldData.stages.length} màn chơi</span><span><Star size={14} /> {selectedWorldData.stages.filter(stage => player.completed.includes(stage.id)).length} đã hoàn thành</span></div></div>
        <div className="map-planet-art"><div className="map-planet-orbit" /><div className="map-planet">{selectedWorldData.icon}</div><span className="map-star star-a">✦</span><span className="map-star star-b">✧</span><span className="map-star star-c">·</span></div>
      </section>
      <div className="stage-section-heading"><div><p className="eyebrow">THE ADVENTURE PATH</p><h2>Hành trình chinh phục</h2></div><span className="muted">{selectedWorldData.stages.filter(stage => player.completed.includes(stage.id)).length}/{selectedWorldData.stages.length} hoàn thành</span></div>
      <div className="stage-path">
        {selectedWorldData.stages.map((stage, index) => {
          const done = player.completed.includes(stage.id);
          const unlocked = canOpenStage(stage);
          return <div className={'stage-path-row ' + (done ? 'done' : unlocked ? 'unlocked' : 'locked')} key={stage.id}>
            <div className="stage-node-column"><div className="stage-node">{done ? <Check size={18} /> : unlocked ? <span>{String(index + 1).padStart(2, '0')}</span> : <Lock size={15} />}</div>{index < selectedWorldData.stages.length - 1 && <div className="stage-connector" />}</div>
            <div className="stage-card"><div className="stage-card-icon">{stage.kind === 'boss' ? <Crown size={21} /> : stage.kind === 'puzzle' ? <CircleHelp size={21} /> : stage.kind === 'challenge' ? <Zap size={21} /> : <BookOpen size={21} />}</div><div className="stage-card-main"><div className="stage-card-top"><span className="stage-kind">{kindLabel[stage.kind]}</span>{done && <span className="completed-label"><CheckCircle2 size={12} /> ĐÃ HOÀN THÀNH</span>}{!unlocked && <span className="locked-label"><Lock size={12} /> ĐANG KHÓA</span>}</div><h3>{stage.title}</h3><p>{stage.description}</p><div className="stage-tags"><span>{stage.chapterTitle}</span><span>Độ khó {'★'.repeat(stage.difficulty)}{'☆'.repeat(3 - stage.difficulty)}</span><span>{stage.questions.length} câu hỏi</span></div></div><div className="stage-card-action">{unlocked ? <button className={done ? 'replay-button' : 'primary-button'} onClick={() => startStage(stage)}>{done ? <><RotateCcw size={15} /> Chơi lại</> : <><Play size={15} /> Bắt đầu</>}</button> : <span className="unlock-hint">Hoàn thành màn trước</span>}<small>+{stage.rewardCoins} xu · +{stage.rewardXp} EXP</small></div></div>
          </div>;
        })}
      </div>
    </>
  );

  const renderQuests = () => (
    <>
      {pageTitle('DAILY OBJECTIVES', 'Bảng nhiệm vụ', 'Tiến độ được cập nhật tự động theo những gì mày thực sự hoàn thành.')}
      <div className="quest-summary-strip"><div><Target size={19} /><span><strong>{quests.filter(quest => quest.progress >= quest.target).length}/{quests.length}</strong><small>Nhiệm vụ hoàn tất hôm nay</small></span></div><div><Coins size={19} /><span><strong>{quests.reduce((sum, quest) => sum + (player.claimedQuests.includes(today + ':' + quest.id) ? quest.reward : 0), 0)} xu</strong><small>Phần thưởng đã nhận hôm nay</small></span></div><div><Activity size={19} /><span><strong>{todayHistory.length}</strong><small>Câu hỏi đã trả lời hôm nay</small></span></div></div>
      <div className="panel quest-board"><div className="panel-heading"><div><p className="eyebrow">DAILY QUESTS</p><h2>Nhiệm vụ hôm nay</h2></div><span className="date-chip">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
        <div className="quest-list">{quests.map(quest => {
          const done = quest.progress >= quest.target;
          const claimed = player.claimedQuests.includes(today + ':' + quest.id);
          return <div className="quest-board-row" key={quest.id}><div className="quest-emoji large-emoji">{quest.icon}</div><div className="quest-board-main"><strong>{quest.title}</strong><p>{quest.description}</p>{progressBar((quest.progress / quest.target) * 100)}<small>{Math.min(quest.progress, quest.target)} / {quest.target} tiến trình</small></div><div className="quest-board-reward"><span>✦ {quest.reward} xu</span><button disabled={!done || claimed} className={done && !claimed ? 'claim-button' : 'disabled-claim'} onClick={() => claimQuest(quest.id, quest.reward)}>{claimed ? 'Đã nhận' : done ? 'Nhận thưởng' : 'Chưa xong'}</button></div></div>;
        })}</div>
      </div>
      <div className="panel quest-note"><div className="note-icon"><Shield size={18} /></div><div><strong>Phần thưởng không thay thế việc học</strong><p>Xu và EXP chỉ được cấp khi hoàn thành điều kiện. Không có cơ chế trả phí, quay thưởng hay mua điểm kiến thức.</p></div></div>
    </>
  );

  const renderArchive = () => (
    <>
      {pageTitle('KNOWLEDGE ARCHIVE', 'Thư viện tri thức', 'Lưu những câu trả lời sai để quay lại đúng phần kiến thức cần củng cố.')}
      <div className="archive-summary">
        <div className="archive-summary-card"><div className="stat-icon orange"><BookOpen size={19} /></div><strong>{wrongQuestions.length}</strong><span>Câu hỏi cần ôn</span></div>
        <div className="archive-summary-card"><div className="stat-icon violet"><Target size={19} /></div><strong>{new Set(wrongQuestions.map(question => question.topic)).size}</strong><span>Chủ đề cần xem lại</span></div>
        <div className="archive-summary-card"><div className="stat-icon cyan"><CheckCircle2 size={19} /></div><strong>{player.history.filter(item => item.correct).length}</strong><span>Lượt trả lời đúng</span></div>
      </div>
      <section className="panel archive-panel">
        <div className="panel-heading"><div><p className="eyebrow">REVIEW QUEUE</p><h2>Câu hỏi cần củng cố</h2></div><button className="primary-button" disabled={wrongQuestions.length === 0} onClick={startReview}>Ôn tập ngay <Play size={15} /></button></div>
        <div className="search-box"><Search size={16} /><input value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder="Tìm theo chủ đề hoặc nội dung câu hỏi..." /></div>
        {wrongQuestions.length ? <div className="archive-list">{wrongQuestions.filter(question => (question.topic + ' ' + question.prompt).toLocaleLowerCase('vi').includes(searchTerm.toLocaleLowerCase('vi'))).map((question, index) => <details className="archive-item" key={question.id}><summary><span className="archive-number">{String(index + 1).padStart(2, '0')}</span><div><strong>{question.topic}</strong><p>{question.prompt}</p></div><ChevronRight size={17} /></summary><div className="archive-answer"><span className="answer-tag">GIẢI THÍCH</span><p>{question.explanation}</p><span className="hint-tag">GỢI Ý</span><p>{question.hint}</p></div></details>)}</div> : <div className="empty-state"><div className="empty-icon">✧</div><strong>Chưa có câu hỏi cần ôn</strong><span>Những câu trả lời sai sẽ tự động xuất hiện tại đây.</span></div>}
      </section>
    </>
  );

  const renderAnalytics = () => (
    <>
      {pageTitle('LEARNING ANALYTICS', 'Phân tích học tập', 'Tổng hợp từ lịch sử làm bài trên thiết bị này. Dữ liệu trống được giữ nguyên, không tự tạo số liệu.')}
      <div className="analytics-stat-grid">
        <div className="analytics-stat"><small>TỔNG CÂU HỎI</small><strong>{player.history.length}</strong><span>lượt trả lời được ghi nhận</span></div>
        <div className="analytics-stat"><small>ĐỘ CHÍNH XÁC</small><strong>{player.history.length ? Math.round((player.history.filter(item => item.correct).length / player.history.length) * 100) : 0}%</strong><span>tính trên toàn bộ lượt trả lời</span></div>
        <div className="analytics-stat"><small>MÀN ĐÃ VƯỢT</small><strong>{player.completed.length}</strong><span>trên {allStages.length} màn</span></div>
        <div className="analytics-stat"><small>ĐÃ DÙNG GỢI Ý</small><strong>{player.history.filter(item => item.hintUsed).length}</strong><span>lượt sử dụng gợi ý</span></div>
      </div>
      <div className="content-grid analytics-grid">
        <section className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">7-DAY ACTIVITY</p><h2>Hoạt động 7 ngày gần nhất</h2></div><span className="chart-legend"><i /> Câu hỏi đã làm</span></div>
          {player.history.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={250}><BarChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}><CartesianGrid stroke="#28334c" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="day" tick={{ fill: '#8995ad', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fill: '#8995ad', fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ background: '#18243b', border: '1px solid #34415d', borderRadius: 12, color: '#fff' }} /><Bar dataKey="questions" name="Câu hỏi" fill="#8f7cff" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <div className="empty-state chart-empty"><BarChart3 size={26} /><strong>Chưa có dữ liệu biểu đồ</strong><span>Hãy làm vài câu hỏi để ghi nhận hoạt động học tập.</span></div>}
        </section>
        <section className="panel mastery-panel"><div className="panel-heading"><div><p className="eyebrow">TOPIC MASTERY</p><h2>Theo chủ đề</h2></div></div>
          {topicStats.length ? <div className="mastery-list">{topicStats.slice(0, 7).map(item => <div className="mastery-row" key={item.topic}><div><strong>{item.topic}</strong><span>{item.total} lượt làm</span></div><div className="mastery-bar-row">{progressBar(item.accuracy, item.accuracy >= 75 ? '#4cc8b4' : item.accuracy >= 50 ? '#d8ae64' : '#e27f8e')}<b>{item.accuracy}%</b></div></div>)}</div> : <div className="empty-state chart-empty"><Target size={24} /><strong>Chưa xác định mức độ thành thạo</strong><span>Hệ thống cần dữ liệu làm bài trước khi đánh giá.</span></div>}
        </section>
      </div>
      <section className="panel subject-analytics"><div className="panel-heading"><div><p className="eyebrow">SUBJECT OVERVIEW</p><h2>Tiến độ theo môn học</h2></div></div><div className="subject-progress-list">{worlds.map(world => { const done = world.stages.filter(stage => player.completed.includes(stage.id)).length; const count = player.history.filter(item => item.subjectId === world.id).length; return <div className="subject-progress-row" key={world.id}><span className="subject-icon" style={{ color: world.accent }}>{world.icon}</span><div><strong>{world.title}</strong><small>{done}/{world.stages.length} màn · {count} câu trả lời</small></div><div className="subject-progress-bar">{progressBar((done / world.stages.length) * 100, world.accent)}</div><b>{Math.round((done / world.stages.length) * 100)}%</b></div>; })}</div></section>
    </>
  );

  const renderInventory = () => (
    <>
      {pageTitle('ITEM COLLECTION', 'Túi đồ & cửa hàng', 'Trang phục và phụ kiện chỉ thay đổi ngoại hình nhân vật, không tạo lợi thế khi làm bài.')}
      <div className="inventory-hero"><div className="inventory-avatar">{player.profile!.avatar}<span>{shopItems.find(item => item.id === player.equipped)?.icon ?? '🧥'}</span></div><div><p className="eyebrow">CURRENT LOADOUT</p><h2>{player.profile!.name}</h2><p>Đang trang bị: {shopItems.find(item => item.id === player.equipped)?.name ?? 'Áo choàng lữ hành'}</p><span className="level-chip">LEVEL {level.level}</span></div><div className="inventory-balance"><Coins size={19} /><strong>{player.coins}</strong><small>COINS AVAILABLE</small></div></div>
      <div className="section-title-row"><div><p className="eyebrow">COSMETIC COLLECTION</p><h2>Bộ sưu tập vật phẩm</h2></div><span className="muted">{player.inventory.length}/{shopItems.length} vật phẩm sở hữu</span></div>
      <div className="shop-grid">{shopItems.map(item => { const owned = player.inventory.includes(item.id); const equipped = player.equipped === item.id; return <div className={'shop-card ' + (equipped ? 'equipped' : '')} key={item.id}><div className="shop-item-art">{item.icon}{equipped && <span><Check size={12} /> ĐANG DÙNG</span>}</div><h3>{item.name}</h3><p>{item.description}</p><div className="shop-card-bottom"><span>{item.price === 0 ? 'MIỄN PHÍ' : <><span className="coin-icon">✦</span> {item.price}</>}</span><button disabled={equipped} className={owned ? 'replay-button' : 'primary-button'} onClick={() => buyItem(item.id, item.price)}>{equipped ? 'Đang dùng' : owned ? 'Trang bị' : 'Mua vật phẩm'}</button></div></div>; })}</div>
    </>
  );

  const renderProfile = () => (
    <>
      {pageTitle('PLAYER PROFILE', 'Hồ sơ nhà thám hiểm', 'Theo dõi thành tích, cấp độ và toàn bộ dấu mốc trên hành trình.')}
      <section className="profile-hero"><div className="profile-avatar-large">{player.profile!.avatar}</div><div className="profile-main"><p className="eyebrow">KNOWLEDGE EXPLORER</p><h2>{player.profile!.name}</h2><div className="profile-badges"><span><Star size={13} /> Level {level.level}</span><span><Trophy size={13} /> {player.completed.length} màn hoàn thành</span><span><Flame size={13} /> {player.clears.length} lần chiến thắng</span></div></div><div className="profile-exp"><strong>{level.current} / {level.needed} EXP</strong>{progressBar(level.percent)}<small>Tiến độ cấp độ hiện tại</small></div></section>
      <div className="profile-achievements"><div className="section-title-row"><div><p className="eyebrow">ACHIEVEMENTS</p><h2>Dấu mốc đã đạt</h2></div></div><div className="achievement-grid">
        {[{id:'first',title:'Bước chân đầu tiên',desc:'Hoàn thành màn học đầu tiên.',icon:'🌱',done:player.completed.length>=1},{id:'five',title:'Kẻ khám phá',desc:'Hoàn thành 5 màn học tập.',icon:'🧭',done:player.completed.length>=5},{id:'boss',title:'Kẻ hạ Boss',desc:'Chiến thắng một thử thách Boss.',icon:'👑',done:player.completed.some(id => id.endsWith('boss'))},{id:'accurate',title:'Tư duy chính xác',desc:'Đạt ít nhất 80% chính xác sau 10 câu.',icon:'🎯',done:player.history.length>=10 && player.history.filter(item=>item.correct).length/player.history.length>=0.8}].map(item => <div key={item.id} className={'achievement-card ' + (item.done?'earned':'')}><span>{item.icon}</span><div><strong>{item.title}</strong><small>{item.desc}</small></div>{item.done?<CheckCircle2 size={17}/>:<Lock size={15}/>}</div>)}
      </div></div>
      <section className="panel profile-settings"><div><p className="eyebrow">LOCAL PROFILE</p><h3>Quản lý dữ liệu trên thiết bị</h3><p>Hồ sơ hiện tại được lưu trong bộ nhớ trình duyệt. Xóa dữ liệu sẽ đưa tài khoản này về trạng thái ban đầu trên thiết bị đang dùng.</p></div><button className="danger-button" onClick={resetLocalProfile}><LogOut size={15} /> Xóa hồ sơ cục bộ</button></section>
    </>
  );

  const renderGame = () => {
    if (!session) return null;
    const question = session.questions[session.index];
    const stage = stageById.get(session.stageId);
    const progress = ((session.index + (session.submitted ? 1 : 0)) / session.questions.length) * 100;
    return <div className="game-shell">
      <div className="game-topline"><button className="back-button" onClick={() => { setSession(null); setView(session.stageId === 'review' ? 'archive' : 'map'); }}><ArrowLeft size={16} /> Thoát màn</button><div className="game-stage-label">{session.stageId === 'review' ? 'KNOWLEDGE REVIEW' : kindLabel[stage?.kind ?? 'normal']}<strong>{stage?.title ?? 'Ôn tập tri thức'}</strong></div><div className="game-counter">CÂU {session.index + 1}<span> / {session.questions.length}</span></div></div>
      <div className="game-progress-line">{progressBar(progress)}</div>
      <div className="game-main">
        <div className="game-side-panel"><div className="game-side-emblem">{session.stageId === 'review' ? '📚' : worlds.find(world => world.stages.some(item => item.id === session.stageId))?.icon}</div><p className="eyebrow">LEARNING OBJECTIVE</p><h3>{question.topic}</h3><p className="muted">{stage?.description ?? 'Ôn lại các câu hỏi từng trả lời chưa chính xác.'}</p><div className="game-side-tip"><Sparkles size={16} /><span>Đọc kỹ đề bài, suy luận trước khi chọn đáp án. Gợi ý chỉ mở thêm một hướng suy nghĩ.</span></div><div className="game-side-progress"><span>Tiến độ màn chơi</span><strong>{Math.round(progress)}%</strong>{progressBar(progress)}</div></div>
        <div className="question-panel"><div className="question-meta"><span className="question-number">QUEST {String(session.index + 1).padStart(2,'0')}</span><span className="difficulty-label">ĐỘ KHÓ {'★'.repeat(question.difficulty)}{'☆'.repeat(3-question.difficulty)}</span></div><h2>{question.prompt}</h2>
          {question.kind === 'short' ? <div className="short-answer-wrap"><label htmlFor="short-answer">Câu trả lời của mày</label><input id="short-answer" value={session.value} disabled={session.submitted} onChange={event => setSession(current => current ? { ...current, value: event.target.value } : current)} placeholder="Nhập đáp án..." onKeyDown={event => { if (event.key === 'Enter' && !session.submitted) submitAnswer(); }} /></div> : <div className="answer-options">{(question.options ?? []).map((option, index) => { const key = String.fromCharCode(65 + index); const chosen = session.value === key; const correctOption = session.submitted && question.answer === key; const wrongChosen = session.submitted && chosen && !session.currentCorrect; return <button key={key} disabled={session.submitted} className={'answer-option ' + (chosen ? 'selected' : '') + (correctOption ? ' answer-correct' : '') + (wrongChosen ? ' answer-wrong' : '')} onClick={() => setSession(current => current ? { ...current, value: key } : current)}><span className="option-letter">{key}</span><span>{option}</span>{correctOption && <CheckCircle2 size={18} />}{wrongChosen && <X size={18} />}</button>; })}</div>}
          {session.hintVisible && <div className="hint-box"><Sparkles size={17} /><div><strong>Gợi ý</strong><p>{question.hint}</p></div></div>}
          {session.submitted && <div className={'answer-feedback ' + (session.currentCorrect ? 'feedback-success' : 'feedback-error')}><div className="feedback-heading">{session.currentCorrect ? <CheckCircle2 size={18} /> : <CircleHelp size={18} />}<strong>{session.currentCorrect ? 'Chính xác! Mày đã nắm đúng ý.' : 'Chưa chính xác. Hãy xem lại lập luận.'}</strong></div><p>{question.explanation}</p>{!session.currentCorrect && <small>Câu hỏi đã được lưu trong Thư viện tri thức để ôn tập sau.</small>}</div>}
          <div className="question-actions">{!session.submitted ? <><button className="hint-button" onClick={() => setSession(current => current ? { ...current, hintVisible: true, hintUsed: true } : current)} disabled={session.hintVisible}><CircleHelp size={16} /> {session.hintVisible ? 'Đã xem gợi ý' : 'Xem gợi ý'}</button><button className="primary-button submit-button" onClick={submitAnswer}>Kiểm tra đáp án <ArrowRight size={16} /></button></> : <button className="primary-button submit-button" onClick={goNextQuestion}>{session.index === session.questions.length - 1 ? 'Hoàn thành màn' : 'Câu tiếp theo'} <ArrowRight size={16} /></button>}</div>
        </div>
      </div>
    </div>;
  };

  const renderResult = () => {
    if (!result) return null;
    const percent = Math.round((result.correct / Math.max(1, result.total)) * 100);
    return <div className="result-wrap"><div className="result-card"><div className={'result-seal ' + (result.passed ? 'win' : 'try-again')}>{result.passed ? <Trophy size={31} /> : <RotateCcw size={30} />}</div><p className="eyebrow">{result.stageId === 'review' ? 'KNOWLEDGE REVIEW' : result.passed ? 'STAGE CLEARED' : 'KEEP LEARNING'}</p><h1>{result.stageId === 'review' ? 'Hoàn thành lượt ôn tập' : result.passed ? 'Cửa ải đã được chinh phục!' : 'Chưa vượt qua thử thách'}</h1><p className="muted">{result.stageTitle}</p><div className="result-score"><strong>{percent}%</strong><span>{result.correct} / {result.total} câu trả lời đúng</span></div><div className="result-progress">{progressBar(percent, result.passed ? '#56cbb3' : '#e7a964')}</div>
      {result.firstClear ? <div className="reward-recap"><div><Coins size={19} /><strong>+{result.coins}</strong><small>COINS</small></div><div><Zap size={19} /><strong>+{result.xp}</strong><small>EXP</small></div><div><Award size={19} /><strong>NEW</strong><small>THÀNH TÍCH</small></div></div> : result.passed && result.stageId !== 'review' ? <p className="replay-note">Màn đã hoàn thành từ trước. Lượt chơi lại không cộng thêm thưởng để tránh tích lũy lặp.</p> : null}
      {result.reviewTopics.length > 0 && <div className="result-review"><strong>Chủ đề cần củng cố</strong><div>{result.reviewTopics.map(topic => <span key={topic}>{topic}</span>)}</div><p>Các câu trả lời sai đã được lưu vào Thư viện tri thức.</p></div>}
      <div className="result-actions"><button className="subtle-button" onClick={() => { setResult(null); setView(result.stageId === 'review' ? 'archive' : 'map'); }}>Quay lại bản đồ</button><button className="primary-button" onClick={() => { const stage = stageById.get(result.stageId); setResult(null); if (stage) startStage(stage); else setView('archive'); }}>{result.stageId === 'review' ? 'Đóng ôn tập' : 'Chơi lại màn'} <RotateCcw size={15} /></button></div>
    </div><div className="result-stars">✦　　 ·　✧　　　　 ✦</div></div>;
  };

  return (
    <div className="app-shell">
      {sidebar}
      <div className="main-column">
        {header}
        <main className={'main-content ' + (view === 'game' || view === 'result' ? 'main-game' : '')}>
          {view === 'home' && renderHome()}
          {view === 'map' && renderMap()}
          {view === 'quests' && renderQuests()}
          {view === 'archive' && renderArchive()}
          {view === 'analytics' && renderAnalytics()}
          {view === 'inventory' && renderInventory()}
          {view === 'profile' && renderProfile()}
          {view === 'game' && renderGame()}
          {view === 'result' && renderResult()}
        </main>
        <footer className="app-footer"><span>LEARNING RPG <b>·</b> KNOWLEDGE IS YOUR POWER</span><span>LOCAL MVP · DỮ LIỆU LƯU TRÊN THIẾT BỊ</span></footer>
      </div>
      <nav className="mobile-nav">{navItems.slice(0, 5).map(item => { const Icon = item.icon; return <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => { setView(item.id); setSession(null); setResult(null); }}><Icon size={18} /><span>{item.label}</span></button>; })}</nav>
      {notice && <div className="toast-message"><CheckCircle2 size={17} /> {notice}</div>}
    </div>
  );
}

export default App;
