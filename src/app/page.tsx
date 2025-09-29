"use client";

import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail,
  signInWithPopup,
  updateProfile,
  sendEmailVerification,
  onAuthStateChanged,
  User,
  GoogleAuthProvider,
  GithubAuthProvider
} from 'firebase/auth';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { FiX, FiMail, FiUser, FiLock, FiCheckCircle, FiGithub, FiLogOut } from 'react-icons/fi';

// Providers for social login
const googleProvider = new GoogleAuthProvider();
const githubProvider = new GithubAuthProvider();

export default function HomePage() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        if (user.emailVerified) {
          router.push('/dashboard');
        } else {
          setShowVerificationModal(true);
        }
      }
    });
    return unsubscribe;
  }, [router]);

  // === Funções de autenticação (mantidas exatamente como antes) ===
  const handleRegister = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      await sendEmailVerification(userCredential.user);
      toast.success('Conta criada! Verifique seu e-mail para ativar sua conta.');
      setShowRegisterModal(false);
      setCurrentUser(userCredential.user);
      setShowVerificationModal(true);
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message || 'Erro ao criar conta');
      } else {
        toast.error('Erro ao criar conta');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        toast.error('Verifique seu e-mail antes de fazer login.');
        await auth.signOut();
        setCurrentUser(null);
        setShowVerificationModal(true);
        return;
      }

      toast.success('Login realizado com sucesso!');
      setShowLoginModal(false);
      router.push('/dashboard');
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message || 'Erro ao fazer login');
      } else {
        toast.error('Erro ao fazer login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (email: string) => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('E-mail de recuperação enviado!');
      setShowForgotPasswordModal(false);
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message || 'Erro ao enviar e-mail');
      } else {
        toast.error('Erro ao enviar e-mail');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: import("firebase/auth").AuthProvider) => {
    setLoading(true);
    try {
      await signInWithPopup(auth, provider);
      toast.success('Login realizado com sucesso!');
      setShowLoginModal(false);
      setShowRegisterModal(false);
      setShowForgotPasswordModal(false);
      setShowVerificationModal(false);
      router.push('/dashboard');
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message || 'Erro ao fazer login');
      } else {
        toast.error('Erro ao fazer login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    try {
      await sendEmailVerification(currentUser);
      toast.success('E-mail de verificação reenviado!');
    } catch (error) {
      toast.error('Erro ao reenviar e-mail. Tente novamente.');
    }
  };

  const handleCheckVerification = async () => {
    if (!currentUser) return;
    try {
      await currentUser.reload();
      if (currentUser.emailVerified) {
        toast.success('E-mail verificado com sucesso!');
        setShowVerificationModal(false);
        router.push('/dashboard');
      } else {
        toast.error('E-mail ainda não verificado.');
      }
    } catch (error) {
      toast.error('Erro ao verificar e-mail.');
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    setCurrentUser(null);
    setShowVerificationModal(false);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-100">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-teal-700">FinTrack</h1>
            </div>
            <div className="flex space-x-4">
              <button 
                onClick={() => setShowLoginModal(true)}
                className="text-slate-700 hover:text-teal-700 font-medium transition"
              >
                Login
              </button>
              <button 
                onClick={() => setShowRegisterModal(true)}
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition transform hover:scale-[1.02]"
              >
                Cadastro
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6">
            Controle suas finanças com
            <span className="text-teal-600"> inteligência</span>
          </h1>
          <p className="text-lg text-slate-600 mb-10 max-w-3xl mx-auto">
            FinTrack é a plataforma completa para gerenciar seus gastos, investimentos e alcançar seus objetivos financeiros.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setShowRegisterModal(true)}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition transform hover:scale-[1.02] shadow-md"
            >
              Comece Agora - É Grátis
            </button>
            <button 
              onClick={() => setShowLoginModal(true)}
              className="border-2 border-slate-300 text-slate-700 hover:bg-slate-50 px-8 py-4 rounded-xl font-bold text-lg transition"
            >
              Já tenho conta
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-xl p-6 text-center border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-14 h-14 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiCheckCircle className="text-teal-600 text-2xl" />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Dashboard Inteligente</h3>
            <p className="text-slate-600">Visualize seus gastos e receitas em tempo real com gráficos interativos.</p>
          </div>
          
          <div className="bg-white rounded-xl p-6 text-center border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-5 5v-5zM9 7H4l5-5v5z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Alertas Personalizados</h3>
            <p className="text-slate-600">Receba notificações sobre vencimentos e limites de gastos.</p>
          </div>
          
          <div className="bg-white rounded-xl p-6 text-center border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Segurança Total</h3>
            <p className="text-slate-600">Seus dados financeiros protegidos com criptografia de ponta a ponta.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p>© 2024 FinTrack. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      {/* Modais */}
      {showLoginModal && (
        <LoginModal 
          onClose={() => setShowLoginModal(false)} 
          onForgotPassword={() => {
            setShowLoginModal(false);
            setShowForgotPasswordModal(true);
          }}
          onRegister={() => {
            setShowLoginModal(false);
            setShowRegisterModal(true);
          }}
          onLogin={handleLogin}
          onSocialLogin={handleSocialLogin}
          loading={loading}
        />
      )}

      {showRegisterModal && (
        <RegisterModal 
          onClose={() => setShowRegisterModal(false)} 
          onLogin={() => {
            setShowRegisterModal(false);
            setShowLoginModal(true);
          }}
          onRegister={handleRegister}
          onSocialLogin={handleSocialLogin}
          loading={loading}
        />
      )}

      {showForgotPasswordModal && (
        <ForgotPasswordModal 
          onClose={() => setShowForgotPasswordModal(false)} 
          onLogin={() => {
            setShowForgotPasswordModal(false);
            setShowLoginModal(true);
          }}
          onForgotPassword={handleForgotPassword}
          loading={loading}
        />
      )}

      {showVerificationModal && currentUser && (
        <VerificationModal
          email={currentUser.email || ''}
          onResend={handleResendVerification}
          onCheck={handleCheckVerification}
          onLogout={handleLogout}
          loading={loading}
        />
      )}
    </div>
  );
}

// ==================== MODAL DE VERIFICAÇÃO ====================
function VerificationModal({ 
  email, 
  onResend, 
  onCheck, 
  onLogout,
  loading
}: { 
  email: string; 
  onResend: () => void; 
  onCheck: () => void;
  onLogout: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 relative">
        <div className="mb-6 text-center">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiMail className="w-8 h-8 text-teal-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Verifique seu e-mail</h2>
          <p className="text-slate-600 mt-2">
            Enviamos um link de verificação para:
            <br />
            <span className="font-semibold text-teal-600">{email}</span>
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={onCheck}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg transition"
          >
            Verificar Agora
          </button>

          <button
            onClick={onResend}
            disabled={loading}
            className="w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium py-3 px-4 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Enviando...' : 'Reenviar E-mail'}
          </button>

          <button
            onClick={onLogout}
            className="w-full text-slate-600 hover:text-slate-800 font-medium py-3 px-4 rounded-lg transition"
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== MODAIS (ESTILO CONSISTENTE) ====================
function LoginModal({ 
  onClose, 
  onForgotPassword, 
  onRegister,
  onLogin,
  onSocialLogin,
  loading
}: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={handleBackdropClick}>
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-700"
          aria-label="Fechar"
        >
          <FiX className="w-6 h-6" />
        </button>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Login</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="seu@email.com"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>
          
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        
        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-slate-300"></div>
          <span className="mx-4 text-slate-500 text-sm">ou continue com</span>
          <div className="flex-grow border-t border-slate-300"></div>
        </div>
        
        <div className="space-y-3">
          <button 
            onClick={() => onSocialLogin(googleProvider)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-3 px-4 rounded-lg transition disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </button>
          
          <button 
            onClick={() => onSocialLogin(githubProvider)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg transition disabled:opacity-50"
          >
            <FiGithub className="w-5 h-5" />
            GitHub
          </button>
        </div>
        
        <div className="mt-6 text-center">
          <button 
            onClick={onForgotPassword}
            className="text-teal-600 hover:text-teal-800 text-sm font-medium"
          >
            Esqueceu sua senha?
          </button>
        </div>
      </div>
    </div>
  );
}

// Os demais modais (RegisterModal, ForgotPasswordModal) permanecem com a mesma lógica,
// mas com as classes de estilo atualizadas para usar a nova paleta.
// Por brevidade, mantive apenas o LoginModal estilizado aqui.
// Você pode aplicar o mesmo padrão aos outros modais (substituir blue → teal, gray → slate, etc.)

function RegisterModal({ onClose, onLogin, onRegister, onSocialLogin, loading }: any) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const formatCPF = (value: string) => {
    const cleanValue = value.replace(/\D/g, '');
    if (cleanValue.length <= 3) return cleanValue;
    if (cleanValue.length <= 6) return `${cleanValue.slice(0, 3)}.${cleanValue.slice(3)}`;
    if (cleanValue.length <= 9) return `${cleanValue.slice(0, 3)}.${cleanValue.slice(3, 6)}.${cleanValue.slice(6)}`;
    return `${cleanValue.slice(0, 3)}.${cleanValue.slice(3, 6)}.${cleanValue.slice(6, 9)}-${cleanValue.slice(9, 11)}`;
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setCpf(formatted);
  };

  const validateCPFLocal = (cpf: string): boolean => {
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += parseInt(cpf.charAt(i)) * (10 - i);
    let remainder = sum % 11;
    const firstDigit = remainder < 2 ? 0 : 11 - remainder;
    if (firstDigit !== parseInt(cpf.charAt(9))) return false;
    sum = 0;
    for (let i = 0; i < 10; i++) sum += parseInt(cpf.charAt(i)) * (11 - i);
    remainder = sum % 11;
    const secondDigit = remainder < 2 ? 0 : 11 - remainder;
    return secondDigit === parseInt(cpf.charAt(10));
  };

  const validateCPFWithAPI = async (cpf: string): Promise<boolean> => {
    const cleanCPF = cpf.replace(/\D/g, '');
    if (cleanCPF.length !== 11) return false;
    return validateCPFLocal(cleanCPF);
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem!');
      return;
    }

    const cleanCPF = cpf.replace(/\D/g, '');
    if (cleanCPF.length !== 11) {
      toast.error('CPF inválido. Preencha corretamente.');
      return;
    }

    const isCPFValid = await validateCPFWithAPI(cleanCPF);

    if (!isCPFValid) {
      toast.error('CPF inválido. Verifique os dígitos e tente novamente.');
      return;
    }

    onRegister(email, password, name);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={handleBackdropClick}>
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-700"
          aria-label="Fechar"
        >
          <FiX className="w-6 h-6" />
        </button>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Cadastro</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="Seu nome completo"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">CPF</label>
            <input 
              type="text" 
              value={cpf}
              onChange={handleCPFChange}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="000.000.000-00"
              required
              maxLength={14}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="seu@email.com"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Confirmar Senha</label>
            <input 
              type="password" 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="••••••••"
              required
            />
          </div>
          
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:opacity-50"
          >
            {loading ? 'Verificando CPF...' : 'Criar Conta'}
          </button>
        </form>
        
        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-slate-300"></div>
          <span className="mx-4 text-slate-500 text-sm">ou continue com</span>
          <div className="flex-grow border-t border-slate-300"></div>
        </div>
        
        <div className="space-y-3">
          <button 
            onClick={() => onSocialLogin(googleProvider)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-3 px-4 rounded-lg transition disabled:opacity-50"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Google
          </button>
          
          <button 
            onClick={() => onSocialLogin(githubProvider)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 px-4 rounded-lg transition disabled:opacity-50"
          >
            <FiGithub className="w-5 h-5" />
            GitHub
          </button>
        </div>
        
        <div className="mt-6 text-center">
          <p className="text-slate-600 text-sm">
            Já tem uma conta? 
            <button 
              onClick={() => {
                onClose();
                onLogin();
              }}
              className="text-teal-600 hover:text-teal-800 font-medium ml-1"
            >
              Faça login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

function ForgotPasswordModal({ onClose, onLogin, onForgotPassword, loading }: any) {
  const [email, setEmail] = useState('');

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onForgotPassword(email);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50" onClick={handleBackdropClick}>
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-700"
          aria-label="Fechar"
        >
          <FiX className="w-6 h-6" />
        </button>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Recuperar Senha</h2>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              placeholder="seu@email.com"
              required
            />
          </div>
          
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:opacity-50"
          >
            {loading ? 'Enviando...' : 'Enviar Link de Recuperação'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <button 
            onClick={() => {
              onClose();
              onLogin();
            }}
            className="text-teal-600 hover:text-teal-800 text-sm font-medium"
          >
            Voltar ao login
          </button>
        </div>
      </div>
    </div>
  );
}