import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from "firebase/auth";
import { getFirestore, doc, onSnapshot, collection, addDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { 
  Settings, 
  CheckSquare, 
  Square,
  Skull,
  Flower,
  Zap,
  Anchor,
  Scissors,
  Wifi,
  Clock,
  ArrowRight,
  AlertTriangle,
  Trash2,
  RefreshCcw,
  LogOut,
  User,
  Lock,
  MessageCircle,
  ShieldCheck,
  AlarmClock,
  Instagram
} from 'lucide-react';

// --- CONFIGURAÇÃO DO FIREBASE ---
const getFirebaseConfig = () => {
  try {
    if (typeof __firebase_config !== 'undefined' && __firebase_config) {
      return JSON.parse(__firebase_config);
    }
  } catch (e) { console.error("Config not found"); }
  return {
    apiKey: "AIzaSyBw6ZCcBQRTfcQxbbRCUU7POYN_KmNQ6MA",
    authDomain: "sumar-promo.firebaseapp.com",
    projectId: "sumar-promo",
    storageBucket: "sumar-promo.firebasestorage.app",
    messagingSenderId: "136191422799",
    appId: "1:136191422799:web:bf0e200e39b09b1703153a"
  };
};

const firebaseConfig = getFirebaseConfig();
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'sumar-promo-default';

const getLeadsCollection = () => collection(db, 'artifacts', appId, 'public', 'data', 'leads');

const CATALOG_IMAGES = [
  {id: 1, name: "Flash 01 -  ANGEL", src: "https://i.postimg.cc/1fR58VBS/ANGEL.png/400x400/111/fff?text=ANGEL" },
  {id: 2, name: "Flash02 -  BEATLE-1", src: "https://i.postimg.cc/F7FsYkps/BEATLE-1.png/400x400/111/fff?text=BEATLE-1" },
  {id: 3, name: "Flash03 -  BEATLE-2", src: "https://i.postimg.cc/mtZ2P1jZ/BEATLE-2.png/400x400/111/fff?text=BEATLE-2" },
  {id: 4, name: "Flash04 - BLOSSON", src: "https://i.postimg.cc/PPfrCv44/BLOSSON.png/400x400/111/fff?text=BLOSSON" },
  {id: 5, name: "Flash05 -  BONES", src: "https://i.postimg.cc/F7PF3FC4/BONES.png/400x400/111/fff?text=BONES" },
  {id: 6, name: "Flash06 - BUTTERFLY", src: "https://i.postimg.cc/0b52zKng/BUTTERFLY.png/400x400/111/fff?text=BUTTERFLY" },
  {id: 7, name: "Flash07 - CANDLE", src: "https://i.postimg.cc/ZCYKWvHt/CANDLE.png/400x400/111/fff?text=CANDLE" },
  {id: 8, name: "Flash08 - CHERRY", src: "https://i.postimg.cc/jLqdDnXM/CHERRY.png/400x400/111/fff?text=CHERRY" },
  {id: 9, name: "Flash09 - DAISY", src: "https://i.postimg.cc/QHNxFKb6/DAISY.png/400x400/111/fff?text=DAISY" },
  {id: 10, name: "Flash 10 - DEATH-MARK", src: "https://i.postimg.cc/vc8H4xhd/DEATH-MARK.png/400x400/111/fff?text=DEATH-MARK" },
  {id: 11, name: "Flash 11 - EYE", src: "https://i.postimg.cc/PPfrCv40/EYE.png/400x400/111/fff?text=EYE" },
  {id: 12, name: "Flash 12 - EYES", src: "https://i.postimg.cc/KR9cBcpb/EYES.png/400x400/111/fff?text=EYES" },
  {id: 13, name: "Flash 13 - FLAME", src: "https://i.postimg.cc/0b52zKn1/FLAME.png/400x400/111/fff?text=FLAME" },
  {id: 14, name: "Flash 14 - FLOWER", src: "https://i.postimg.cc/hf4PXQrk/FLOWER.png/400x400/111/fff?text=FLOWER" },
  {id: 15, name: "Flash 15 - FRIDA", src: "https://i.postimg.cc/dLWQrQNJ/FRIDA.png/400x400/111/fff?text=FRIDA" },
  {id: 16, name: "Flash 16 - HAT", src: "https://i.postimg.cc/D8fyS4gY/HAT.png/400x400/111/fff?text=HAT" },
  {id: 17, name: "Flash 17 - HEADS", src: "https://i.postimg.cc/QHNxFKmM/HEADS.png/400x400/111/fff?text=HEADS" },
  {id: 18, name: "Flash 18 - HIBISCO", src: "https://i.postimg.cc/3drJk0Bn/HIBISCO.png/400x400/111/fff?text=HIBISCO" },
  {id: 19, name: "Flash 19 - MANTIS", src: "https://i.postimg.cc/nCVcX92H/MANTIS.png/400x400/111/fff?text=MANTIS" },
  {id: 20, name: "Flash 20 - MOON", src: "https://i.postimg.cc/gnckxLDf/MOON.png/400x400/111/fff?text=MOON" },
  {id: 21, name: "Flash 21 - MOTH-1", src: "https://i.postimg.cc/N5GfK2DQ/MOTH-1.png/400x400/111/fff?text=MOTH-1" },
  {id: 22, name: "Flash 22 - MOTH-2", src: "https://i.postimg.cc/Whpbdq8T/MOTH-2.png/400x400/111/fff?text=MOTH-2" },
  {id: 23, name: "Flash 23 - MUSHROOM", src: "https://i.postimg.cc/c6BL1BQz/MUSHROOM.png/400x400/111/fff?text=MUSHROOM" },
  {id: 24, name: "Flash 24 - PLANT", src: "https://i.postimg.cc/D8fyS4gj/PLANT.png/400x400/111/fff?text=PLANT" },
  {id: 25, name: "Flash 25 - POTION", src: "https://i.postimg.cc/Yh2qvLR9/POTION.png/400x400/111/fff?text=POTION" },
  {id: 26, name: "Flash 26 - POTION2", src: "https://i.postimg.cc/Ln46JgTW/POTION2.png/400x400/111/fff?text=POTION2" },
  {id: 27, name: "Flash 27 - SNAKE", src: "https://i.postimg.cc/xq31j3Kh/SNAKE.png/400x400/111/fff?text=SNAKE" },
  {id: 28, name: "Flash 28 - STAR", src: "https://i.postimg.cc/3WFxrFg6/STAR.png/400x400/111/fff?text=STAR" },
  {id: 29, name: "Flash 29 - SUN", src: "https://i.postimg.cc/vc8H4xzN/SUN.png/400x400/111/fff?text=SUN" },
];

const STENCILS = [
  { Icon: Skull, top: '15%', left: '10%', delay: '0s', size: 40 },
  { Icon: Flower, top: '45%', left: '85%', delay: '2s', size: 30 },
  { Icon: Zap, top: '75%', left: '15%', delay: '4s', size: 25 },
  { Icon: Anchor, top: '25%', left: '70%', delay: '1s', size: 35 },
  { Icon: Scissors, top: '85%', left: '60%', delay: '3s', size: 30 },
];

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#050505',
    color: '#f0f0f0',
    fontFamily: '"Inter", sans-serif',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden'
  },
  stencil: {
    position: 'absolute',
    color: 'rgba(255, 255, 255, 0.03)',
    pointerEvents: 'none',
    animation: 'drift 20s infinite linear'
  },
  box: {
    width: '100%',
    maxWidth: '420px',
    backgroundColor: 'rgba(18, 18, 18, 0.8)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '24px',
    padding: '32px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 0, 60, 0.1)',
    zIndex: 10,
    position: 'relative'
  },
  btn: {
    width: '100%',
    padding: '18px',
    backgroundColor: '#ff003c',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontWeight: '700',
    fontSize: '15px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginTop: '12px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(255, 0, 60, 0.3)'
  },
  input: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    padding: '14px',
    color: 'white',
    marginBottom: '16px',
    outline: 'none',
    boxSizing: 'border-box',
    fontSize: '16px',
    transition: 'border-color 0.3s'
  },
  timer: {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: 'rgba(255, 0, 60, 0.9)',
    color: 'white',
    padding: '8px 20px',
    borderRadius: '50px',
    fontWeight: '800',
    fontSize: '12px',
    zIndex: 100,
    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textTransform: 'uppercase'
  },
  adminToggle: {
    position: 'absolute', 
    bottom: 20, 
    right: 20, 
    opacity: 0.2, 
    background: 'rgba(255,255,255,0.05)', 
    border: '1px solid rgba(255,255,255,0.1)', 
    color: 'white', 
    cursor: 'pointer',
    zIndex: 200,
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
};

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('home'); 
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('Iniciando protocolos...');
  const [prizeType, setPrizeType] = useState(null);
  const [isLuckyWin, setIsLuckyWin] = useState(false);
  const [participantNumber, setParticipantNumber] = useState(null);
  const [leads, setLeads] = useState([]);
  const [adminPass, setAdminPass] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [selectedFlash, setSelectedFlash] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);
  const timerRef = useRef(null);

  // --- CONTROLE DE BLOQUEIO E IMUNIDADE ---
  const [isSafeDevice, setIsSafeDevice] = useState(() => {
    return localStorage.getItem('sumar_admin_immunity') === 'true';
  });

  const [isBlocked, setIsBlocked] = useState(() => {
    return localStorage.getItem('sumar_promo_blocked') === 'true';
  });

  const [timeLeft, setTimeLeft] = useState(() => {
    const saved = localStorage.getItem('sumar_timer');
    // Restaurado para 10 minutos (600 segundos)
    return saved !== null ? parseInt(saved, 10) : 600; 
  });

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) { console.error("Auth error"); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const leadsRef = getLeadsCollection();
    const unsubscribe = onSnapshot(leadsRef, (snap) => {
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      setLeads(list);
    });
    return () => unsubscribe();
  }, [user]);

  // BLOQUEIO UNIVERSAL - MONITORAMENTO
  useEffect(() => {
    if (isBlocked && !['expired', 'admin', 'success', 'home', 'loading'].includes(view)) {
      setView('expired');
    }

    if (timeLeft === 0 && !['home', 'success', 'admin', 'loading', 'expired'].includes(view)) {
      localStorage.setItem('sumar_promo_blocked', 'true');
      setIsBlocked(true);
      setView('expired');
    }

    if (timeLeft >= 0 && timeLeft <= 600) {
      localStorage.setItem('sumar_timer', timeLeft.toString());
    }
  }, [timeLeft, view, isBlocked]);

  useEffect(() => {
    const timerActiveStages = ['connection_failed', 'result', 'catalog', 'form'];
    if (timerActiveStages.includes(view) && !isBlocked) {
      if (view === 'connection_failed' && !localStorage.getItem('sumar_startTime')) {
        localStorage.setItem('sumar_startTime', Date.now().toString());
        sessionStorage.setItem('sumar_sessionActive', 'true');
      }

      timerRef.current = setInterval(() => {
        setTimeLeft(p => (p > 0 ? p - 1 : 0));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [view, isBlocked]);

  const startConnection = () => {
    setView('loading');
    setLoadingProgress(0);
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 6; 
      if (p > 100) p = 100;
      setLoadingProgress(p);
      
      if (p < 20) setStatusMsg("Escaneando canais de rede...");
      else if (p < 40) setStatusMsg("Validando SSL do Estúdio...");
      else if (p < 60) setStatusMsg("Otimizando gateway de acesso...");
      else if (p < 80) setStatusMsg("Sincronizando banco de vagas...");
      else setStatusMsg("Finalizando túnel seguro...");

      if (p >= 100) {
        clearInterval(interval);
        
        const alreadyAccessed = localStorage.getItem('sumar_already_accessed') === 'true';
        
        if (alreadyAccessed || isBlocked) {
          localStorage.setItem('sumar_promo_blocked', 'true');
          setIsBlocked(true);
          setTimeout(() => setView('expired'), 500);
        } else {
          localStorage.setItem('sumar_already_accessed', 'true');
          setTimeout(() => setView('connection_failed'), 500);
        }
      }
    }, 120);
  };

  const determinePrize = () => {
    const confirmedFree = leads.filter(l => l.prize === 'free').length;
    const confirmedDiscount = leads.filter(l => l.prize === 'discount').length;
    const currentParticipantNum = confirmedFree + confirmedDiscount + 1;
    
    setParticipantNumber(currentParticipantNum);

    if (confirmedFree < 10) {
      setPrizeType('free');
      setIsLuckyWin(currentParticipantNum > 10);
    } else if (confirmedDiscount < 10) {
      setPrizeType('discount');
      setIsLuckyWin(currentParticipantNum > 20);
    } else {
      setPrizeType('none');
      setIsLuckyWin(false);
    }
    setView('result');
  };

  const handleFinalConfirm = async () => {
    if (!customerName) return alert("Por favor, informe seu nome!");
    if (!selectedFlash) return alert("Selecione uma arte!");

    const takenImages = leads.map(l => l.selected_flash);
    if (takenImages.includes(selectedFlash.name)) {
      alert("Desculpe! Esta arte acabou de ser selecionada por outro participante. Por favor, escolha outra.");
      setView('catalog');
      setSelectedFlash(null);
      return;
    }
    
    try {
      const leadsRef = getLeadsCollection();
      await addDoc(leadsRef, {
        name: customerName,
        prize: prizeType,
        selected_flash: selectedFlash.name,
        participant_n: participantNumber,
        created_at: serverTimestamp()
      });
      
      const prizeLabel = prizeType === 'free' ? 'FLASH TATTOO GRÁTIS' : '50% DE DESCONTO';
      const msg = `Oi, eu sou ${customerName} e sou o ${participantNumber}º participante. Acabei de validar o meu cupom de ${prizeLabel}! Escolhi a arte: ${selectedFlash.name}. Segue o link da imagem: ${selectedFlash.src}`;
      
      window.open(`https://wa.me/5581994909686?text=${encodeURIComponent(msg)}`, '_blank');
      setView('success');
    } catch (e) { alert("Erro ao salvar."); }
  };

  const unlockAdmin = () => {
    if (adminPass === 'sumar123') {
      setIsAdminUnlocked(true);
    } else {
      alert("Acesso negado.");
    }
  };

  const grantAdminImmunity = () => {
    localStorage.removeItem('sumar_promo_blocked');
    localStorage.removeItem('sumar_timer');
    localStorage.removeItem('sumar_startTime');
    localStorage.removeItem('sumar_already_accessed');
    sessionStorage.removeItem('sumar_sessionActive');
    
    localStorage.setItem('sumar_admin_immunity', 'true');
    setIsSafeDevice(true);
    setIsBlocked(false);
    setTimeLeft(600); 
    alert("IMUNIDADE DE ADMINISTRADOR ATIVADA!");
    setView('home');
  };

  const deleteSelectedLeads = async () => {
    if (selectedLeadIds.length === 0) return;
    if (!window.confirm(`Apagar ${selectedLeadIds.length} contatos?`)) return;
    try {
      const batch = writeBatch(db);
      selectedLeadIds.forEach(id => {
        const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'leads', id);
        batch.delete(docRef);
      });
      await batch.commit();
      setSelectedLeadIds([]);
    } catch (e) { alert("Erro ao apagar."); }
  };

  const handleWhatsAppLostOpportunity = () => {
    const msg = "Meu acesso está bloqueado, mas ainda quero uma tattoo";
    window.open(`https://wa.me/5581994909686?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleInstagramVisit = () => {
    window.open(`https://www.instagram.com/tattosumar/`, '_blank');
  };

  const BackgroundDrift = () => (
    <div style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0 }}>
      <style>{`
        @keyframes drift {
          0% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
          100% { transform: translateY(0) rotate(0deg); }
        }
      `}</style>
      {STENCILS.map((item, idx) => (
        <item.Icon 
          key={idx} 
          size={item.size} 
          style={{
            ...styles.stencil, 
            top: item.top, 
            left: item.left, 
            animationDelay: item.delay 
          }} 
        />
      ))}
    </div>
  );

  if (view === 'admin') {
    return (
      <div style={styles.container}>
        <BackgroundDrift />
        <div style={styles.box}>
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:'24px', borderBottom:'1px solid rgba(255,255,255,0.1)', paddingBottom:'12px'}}>
            <h2 style={{color:'#ff003c', margin:0, fontSize: '16px', fontWeight: '800'}}>PAINEL OPERACIONAL</h2>
            <button onClick={() => setView('home')} style={{background:'none', border:'none', color:'#888', textDecoration:'underline', cursor:'pointer', fontSize:'11px'}}>SAIR</button>
          </div>
          {!isAdminUnlocked ? (
            <div>
              <p style={{fontSize: '12px', color: '#666', marginBottom: '15px'}}>Insira a senha mestra para gerenciar a campanha.</p>
              <input type="password" placeholder="Senha Mestra" style={styles.input} value={adminPass} onChange={e => setAdminPass(e.target.value)} />
              <button onClick={unlockAdmin} style={styles.btn}>AUTENTICAR</button>
            </div>
          ) : (
            <div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginBottom:'20px'}}>
                <div style={{background:'rgba(0,0,0,0.3)', padding:'15px', textAlign:'center', borderRadius:'12px', border:'1px solid rgba(255,255,255,0.05)'}}>
                  <div style={{fontSize:'10px', color:'#ffd700', marginBottom: '5px'}}>FREE</div>
                  <div style={{fontSize:'24px', fontWeight:'900'}}>{leads.filter(l => l.prize === 'free').length}/10</div>
                </div>
                <div style={{background:'rgba(0,0,0,0.3)', padding:'15px', textAlign:'center', borderRadius:'12px', border:'1px solid rgba(255,255,255,0.05)'}}>
                  <div style={{fontSize:'10px', color:'#44aaff', marginBottom: '5px'}}>50% OFF</div>
                  <div style={{fontSize:'24px', fontWeight:'900'}}>{leads.filter(l => l.prize === 'discount').length}/10</div>
                </div>
              </div>

              <div style={{maxHeight:'150px', overflowY:'auto', background:'rgba(0,0,0,0.2)', borderRadius:'12px', padding:'10px', marginBottom: '20px'}}>
                {leads.map(l => (
                  <div key={l.id} onClick={() => setSelectedLeadIds(prev => prev.includes(l.id) ? prev.filter(i => i !== l.id) : [...prev, l.id])} style={{display:'flex', gap:'12px', padding:'12px', borderBottom:'1px solid rgba(255,255,255,0.05)', alignItems: 'center', cursor: 'pointer', backgroundColor: selectedLeadIds.includes(l.id) ? 'rgba(255, 0, 60, 0.05)' : 'transparent', borderRadius: '8px'}}>
                    {selectedLeadIds.includes(l.id) ? <CheckSquare size={16} color="#ff003c" /> : <Square size={16} color="#555" />}
                    <div style={{fontSize:'12px'}}>
                      <div style={{fontWeight:'700'}}>{l.name}</div>
                      <div style={{color:'#666', fontSize: '10px'}}>{l.prize === 'free' ? 'Grátis' : '50% Off'} | {l.selected_flash}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={deleteSelectedLeads} disabled={selectedLeadIds.length === 0} style={{...styles.btn, backgroundColor:'transparent', border: '1px solid #ff003c', color: '#ff003c', height: '40px', fontSize: '12px', opacity: selectedLeadIds.length > 0 ? 1 : 0.3, marginTop: 0}}>
                <Trash2 size={14} /> APAGAR SELECIONADOS
              </button>

              <div style={{marginTop: '20px', paddingTop: '15px', borderTop: '1px solid #222'}}>
                 <button onClick={grantAdminImmunity} style={{...styles.btn, backgroundColor: '#00c853', height: '50px'}}>
                   <ShieldCheck size={18} style={{marginRight: '8px'}}/> ATIVAR IMUNIDADE ADM
                 </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === 'expired') {
    return (
      <div style={styles.container}>
        <BackgroundDrift />
        <button onClick={() => setView('admin')} style={styles.adminToggle}><Settings size={18}/></button>
        <div style={{
          width: '90%',
          maxWidth: '450px',
          backgroundColor: '#121212',
          border: '2px solid rgba(255,255,255,0.2)',
          padding: '40px 20px',
          textAlign: 'center',
          boxShadow: '0 0 30px rgba(0,0,0,0.8)',
          zIndex: 20
        }}>
          <AlarmClock size={60} color="#ff4444" style={{ margin: '0 auto 20px', display: 'block' }} />
          <h1 style={{ color: '#ff003c', fontWeight: '900', fontSize: '26px', margin: '0 0 20px 0', letterSpacing: '1px' }}>ACESSO NEGADO</h1>
          
          <p style={{ fontSize: '14px', color: '#f0f0f0', marginBottom: '20px', fontWeight: '500' }}>
            Detectamos um acesso prévio, abandono de sessão ou o tempo limite de segurança foi atingido.
          </p>

          <p style={{ fontSize: '13px', color: '#aaa', lineHeight: '1.6', marginBottom: '30px' }}>
            Por questões de segurança da rede e integridade da promoção, sua participação nesta sessão foi invalidada e o acesso foi bloqueado permanentemente neste dispositivo.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button onClick={handleWhatsAppLostOpportunity} style={{ ...styles.btn, backgroundColor: '#25D366', marginTop: 0, height: '56px' }}>
              <MessageCircle size={18} /> FALAR CONOSCO NO WHATSAPP
            </button>
            <button onClick={handleInstagramVisit} style={{ ...styles.btn, backgroundColor: 'transparent', border: '1px solid #e1306c', color: '#e1306c', marginTop: 0, height: '56px', boxShadow: 'none' }}>
              <Instagram size={18} /> CONHECER O INSTAGRAM
            </button>
          </div>

          <p style={{ fontSize: '13px', color: '#444', marginTop: '30px', fontStyle: 'italic' }}>
            Sumar Estúdio - Segurança de Dados Ativa
          </p>
        </div>
      </div>
    );
  }

  if (view === 'home' || view === 'loading') {
    return (
      <div style={styles.container}>
        <BackgroundDrift />
        <button onClick={() => setView('admin')} style={styles.adminToggle}><Settings size={18}/></button>
        <div style={styles.box}>
          {view === 'home' ? (
            <div style={{textAlign:'center'}}>
              <div style={{ position: 'relative', display: 'inline-block', marginBottom: '20px'}}>
                 <Wifi size={48} color="#ff003c" style={{ filter: 'drop-shadow(0 0 10px rgba(255,0,60,0.5))'}} />
              </div>
              <h1 style={{fontSize:'42px', fontWeight:'900', margin:'0 0 5px 0', letterSpacing: '-2px', color: '#fff'}}>SUMAR</h1>
              <div style={{fontSize:'13px', color: '#888', letterSpacing: '2px', marginBottom:'30px'}}>ESTÚDIO DE TATUAGEM</div>
              <p style={{fontSize:'14px', color:'#aaa', marginBottom:'30px', lineHeight: '1.6'}}>Conecte-se à nossa rede para liberar seu acesso.</p>
              <button onClick={startConnection} style={styles.btn}>INICIAR CONEXÃO <ArrowRight size={18}/></button>
            </div>
          ) : (
            <div style={{textAlign:'center'}}>
              <h2 style={{fontSize:'20px', fontWeight: '800', marginBottom:'20px', color: '#fff'}}>CONECTANDO...</h2>
              <div style={{width:'100%', height:'8px', backgroundColor:'rgba(255,255,255,0.05)', borderRadius: '10px', marginBottom:'15px', overflow: 'hidden'}}>
                <div style={{height:'100%', backgroundColor:'#ff003c', width: `${loadingProgress}%`, transition:'width 0.2s', boxShadow: '0 0 15px #ff003c'}}></div>
              </div>
              <p style={{fontSize:'12px', color:'#666', fontStyle: 'italic'}}>{statusMsg}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <BackgroundDrift />
      <div style={styles.timer}><Clock size={14}/> EXPIRA EM: {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')}</div>
      <div style={styles.box}>
        {view === 'connection_failed' && (
          <div style={{textAlign:'center'}}>
            <div style={{ backgroundColor: 'rgba(255,  0, 60, 0.1)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px'}}>
              <AlertTriangle size={32} color="#ff003c" />
            </div>
            <h1 style={{fontSize:'28px', fontWeight: '900', margin:'0 0 10px 0', color: '#fff'}}>ERRO DE REDE</h1>
            <div style={{fontSize:'14px', color:'#ccc', marginBottom:'20px', lineHeight: '1.5'}}>
              Não conseguimos validar seu acesso Wi-Fi.<br /><br />
              <strong>Ainda bem 🙂</strong><br /><br />
             Pois se você for um dos 10 primeiros a escanear e validar a promoção, você ganha uma FLASH TATTOO.
            </div>
            <div style={{backgroundColor:'rgba(255, 255, 255, 0.03)', padding:'20px', borderRadius:'16px', border:'1px solid rgba(255,255,255,0.05)', marginBottom:'25px'}}>
              <p style={{fontSize:'13px', color:'#fff', fontWeight: '800', marginBottom:'10px'}}>Tá desconfiado!</p>
              <p style={{fontSize:'13px', color:'#888', marginBottom:'15px'}}>Então confere nosso Insta, volta e valida.<br />Mas vai rápido, o cronômetro ali em cima não dá segunda chance.</p>
              <a href="https://www.instagram.com/tattosumar/" target="_blank" rel="noopener noreferrer" style={{color: '#ff003c', fontWeight:'800', textDecoration:'none', fontSize:'15px', borderBottom: '2px solid #ff003c'}}>@TATTOSUMAR</a>
            </div>
            <button onClick={determinePrize} style={styles.btn}>DESCOBRIR MINHA COLOCAÇÃO</button>
          </div>
        )}

        {view === 'result' && (
          <div style={{textAlign:'center'}}>
            {prizeType === 'none' ? (
              <div>
                <h1 style={{fontSize: '50px'}}>😔</h1>
                <p style={{fontSize: '14px', lineHeight: '1.6', marginBottom: '20px'}}>
                  Sentimos muito, as vagas esgotaram. Mas nos chamando por aqui, você ainda pode ter uma negociação especial no estúdio.
                </p>
                <button 
                  onClick={() => window.open(`https://wa.me/5581994909686?text=${encodeURIComponent('Oi, perdi a promoção mas ainda quero desconto')}`, '_blank')} 
                  style={{...styles.btn, backgroundColor: '#25D366'}}
                >
                  FALE CONOSCO
                </button>
              </div>
            ) : (
              <div>
                <div style={{marginBottom:'20px', fontSize:'12px', color:'#ff003c', fontWeight: '800', letterSpacing: '2px'}}>CUPOM LIBERADO</div>
                <div style={{marginBottom:'15px', fontSize:'14px', color:'#fff', fontWeight: '500'}}>
                   {isLuckyWin ? (
                     `Você foi o ${participantNumber}º participante`
                   ) : (
                     `Você foi o ${participantNumber}º participante e ganhou:`
                   )}
                </div>
                <div style={{backgroundColor:'#fff', color:'#000', padding:'25px', borderRadius: '16px', fontWeight:'900', fontSize:'20px', transform:'rotate(-1deg)', boxShadow:'10px 10px 0px #ff003c', marginBottom:'30px', lineHeight: '1.2'}}>
                  {isLuckyWin ? (
                    <>
                      <div style={{fontSize: '14px', color: '#ff003c', marginBottom: '8px'}}>QUE SORTE ALGUÉM DESISTIU DE UMA DAS VAGAS E AGORA VOCÊ GANHOU:</div>
                      {prizeType === 'free' ? 'UMA TATUAGEM GRÁTIS' : '50% DE DESCONTO'}
                    </>
                  ) : (
                    prizeType === 'free' ? 'FLASH TATTOO GRÁTIS' : '50% DE DESCONTO'
                  )}
                  <div style={{fontSize:'13px', marginTop:'8px', color:'#666', fontWeight: '600'}}>(Válido para as artes disponíveis a seguir)</div>
                </div>
                <button onClick={() => setView('catalog')} style={styles.btn}>RESGATAR AGORA</button>
              </div>
            )}
          </div>
        )}

        {view === 'catalog' && (
          <div>
            <h2 style={{fontSize:'22px', fontWeight: '900', marginBottom:'15px', textAlign: 'center', color: '#fff'}}>ESCOLHA SUA ARTE</h2>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', maxHeight:'320px', overflowY:'auto', paddingRight:'5px', marginBottom: '20px'}}>
              {CATALOG_IMAGES.map(img => {
                const isTaken = leads.some(l => l.selected_flash === img.name);
                return (
                  <div key={img.id} 
                       onClick={() => !isTaken && setSelectedFlash(img)} 
                       style={{
                        borderRadius: '12px',
                        border: isTaken ? '1px solid #222' : (selectedFlash?.id === img.id ? '2px solid #ff003c' : '1px solid rgba(255,255,255,0.1)'), 
                        padding:'6px', 
                        background:'rgba(255,255,255,0.02)', 
                        cursor: isTaken ? 'not-allowed' : 'pointer',
                        transition: 'all 0.3s ease',
                        position: 'relative',
                        opacity: isTaken ? 0.3 : 1
                      }}>
                    <img src={img.src} alt={img.name} style={{
                      width:'100%', 
                      borderRadius: '8px', 
                      filter: isTaken ? 'grayscale(100%)' : (selectedFlash?.id === img.id ? 'none' : 'grayscale(100%) opacity(0.5)')
                    }} />
                    {isTaken && (
                      <div style={{
                        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                        backgroundColor: '#ff003c', color: 'white', fontSize: '9px', padding: '4px 8px', borderRadius: '4px',
                        fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap', zIndex: 2
                      }}>
                        <Lock size={10} /> ESGOTADO
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <button onClick={() => selectedFlash ? setView('form') : alert("Selecione uma arte!")} style={styles.btn}>PRÓXIMO PASSO</button>
          </div>
        )}

        {view === 'form' && (
          <div>
            <h2 style={{fontSize:'22px', fontWeight: '900', marginBottom:'10px', color: '#fff'}}>RESERVA FINAL</h2>
            <p style={{fontSize:'13px', color:'#888', marginBottom:'20px'}}>Informe seu nome completo para o agendamento:</p>
            <input type="text" placeholder="Seu Nome Completo" style={styles.input} value={customerName} onChange={e => setCustomerName(e.target.value)} />
            
            <p style={{fontSize:'12px', color:'#ff003c', marginBottom:'20px', lineHeight: '1.4', fontWeight: '500'}}>
              Ao confirmar você será direcionado ao WhatsApp do estúdio para validação do cupom.<br />
              Envie a mensagem automática para confirmar a participação. <br />Caso contrário seu prêmio será redirecionado.
            </p>

            <button onClick={handleFinalConfirm} style={styles.btn}>VALIDAR PROMOÇÃO</button>
          </div>
        )}

        {view === 'success' && (
          <div style={{textAlign:'center'}}>
             <div style={{ backgroundColor: 'rgba(0, 255, 100, 0.1)', width: '70px', height: '70px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 25px'}}>
              <CheckSquare size={36} color="#00ff64" />
            </div>
            <h2 style={{fontSize:'24px', fontWeight: '900', color: '#00ff64'}}>RESERVADO COM SUCESSO!</h2>
            <p style={{fontSize:'14px', color:'#aaa', margin:'20px 0'}}>Sua vaga foi bloqueada por 24h.</p>
          </div>
        )}
      </div>
    </div>
  );
}