/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Users, 
  Dumbbell, 
  LineChart as LucideLineChart, 
  ClipboardCheck, 
  Plus, 
  Search, 
  ChevronRight,
  TrendingUp,
  Scale,
  UserPlus,
  LogOut,
  Sparkles,
  Target,
  Calendar,
  Activity,
  Trash2,
  Edit2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  LineChart as RechartsLineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Student, Evaluation, Workout, Exercise } from './types';
import { generateWorkoutSuggestion } from './lib/gemini';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Login Handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        setIsLoggedIn(true);
        fetchStudents();
      } else {
        alert('Credenciais inválidas.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      if (res.ok) {
        alert('Cadastro realizado com sucesso! Faça login.');
        setIsSignup(false);
      } else {
        const data = await res.json();
        alert(data.error || 'Erro ao cadastrar.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudents = async () => {
    const res = await fetch('/api/students');
    const data = await res.json();
    setStudents(data);
  };

  const fetchStudentData = async (studentId: string) => {
    const [evalsRes, workoutsRes] = await Promise.all([
      fetch(`/api/evaluations/${studentId}`),
      fetch(`/api/workouts/${studentId}`)
    ]);
    setEvaluations(await evalsRes.json());
    setWorkouts(await workoutsRes.json());
  };

  useEffect(() => {
    if (selectedStudent) {
      fetchStudentData(selectedStudent.id);
    }
  }, [selectedStudent]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="border-zinc-800 bg-zinc-900 text-zinc-100">
            <CardHeader className="space-y-1 text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-orange-500 rounded-2xl shadow-lg shadow-orange-500/20">
                  <Dumbbell className="w-8 h-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold tracking-tight">FitPro Manager</CardTitle>
              <CardDescription className="text-zinc-400">
                {isSignup ? 'Crie sua conta de Personal Trainer' : 'Acesse sua conta de Personal Trainer'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-4">
                {isSignup && (
                  <div className="space-y-2">
                    <Input 
                      type="text" 
                      placeholder="Nome Completo" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
                      required
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Input 
                    type="email" 
                    placeholder="Email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Input 
                    type="password" 
                    placeholder="Senha" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500"
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-6 rounded-xl transition-all">
                  {isSignup ? 'Cadastrar' : 'Entrar'}
                </Button>
              </form>
              <div className="mt-6 text-center">
                <button 
                  onClick={() => setIsSignup(!isSignup)}
                  className="text-sm text-zinc-400 hover:text-orange-500 transition-colors"
                >
                  {isSignup ? 'Já tem uma conta? Entre aqui' : 'Não tem uma conta? Cadastre-se'}
                </button>
              </div>
              {!isSignup && (
                <p className="mt-4 text-xs text-center text-zinc-500">
                  Demo: admin@fitpro.com / admin123
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-900/50 backdrop-blur-xl p-4 flex flex-col gap-6">
        <div className="flex items-center gap-3 px-2">
          <div className="p-2 bg-orange-500 rounded-lg">
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">FitPro</span>
        </div>

        <nav className="flex flex-col gap-2">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')}
            icon={<TrendingUp className="w-4 h-4" />}
            label="Dashboard"
          />
          <NavItem 
            active={activeTab === 'students'} 
            onClick={() => setActiveTab('students')}
            icon={<Users className="w-4 h-4" />}
            label="Alunos"
          />
        </nav>

        <div className="mt-auto pt-4 border-t border-zinc-800">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-zinc-400 hover:text-white hover:bg-zinc-800"
            onClick={() => setIsLoggedIn(false)}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <header>
                <h1 className="text-3xl font-bold tracking-tight">Bem-vindo, Coach</h1>
                <p className="text-zinc-400">Aqui está o resumo dos seus alunos e atividades.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                  title="Total de Alunos" 
                  value={students.length.toString()} 
                  icon={<Users className="text-orange-500" />}
                  description="Alunos ativos no sistema"
                />
                <StatCard 
                  title="Avaliações Pendentes" 
                  value="3" 
                  icon={<ClipboardCheck className="text-blue-500" />}
                  description="Próximos 7 dias"
                />
                <StatCard 
                  title="Novos Treinos" 
                  value="5" 
                  icon={<Dumbbell className="text-green-500" />}
                  description="Atualizados esta semana"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-zinc-900 border-zinc-800 text-white">
                  <CardHeader>
                    <CardTitle>Alunos Recentes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {students.slice(0, 5).map(s => (
                        <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center font-bold text-orange-500">
                              {s.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium">{s.name}</p>
                              <p className="text-xs text-zinc-500">{s.goal}</p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" onClick={() => { setSelectedStudent(s); setActiveTab('students'); }}>
                            Ver Perfil
                          </Button>
                        </div>
                      ))}
                      {students.length === 0 && (
                        <p className="text-center text-zinc-500 py-4">Nenhum aluno cadastrado.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-zinc-900 border-zinc-800 text-white">
                  <CardHeader>
                    <CardTitle>Evolução Geral</CardTitle>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsLineChart data={mockChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
                        <YAxis stroke="#71717a" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46' }}
                          itemStyle={{ color: '#f97316' }}
                        />
                        <Line type="monotone" dataKey="value" stroke="#f97316" strokeWidth={2} dot={{ fill: '#f97316' }} />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'students' && (
            <motion.div 
              key="students"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {!selectedStudent ? (
                <>
                  <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold tracking-tight">Meus Alunos</h1>
                    <AddStudentDialog onAdded={fetchStudents} />
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <Input 
                      placeholder="Buscar aluno..." 
                      className="pl-10 bg-zinc-900 border-zinc-800 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {students.map(s => (
                      <Card 
                        key={s.id} 
                        className="bg-zinc-900 border-zinc-800 hover:border-orange-500/50 transition-all cursor-pointer group"
                        onClick={() => setSelectedStudent(s)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center font-bold text-orange-500 text-xl">
                              {s.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-lg group-hover:text-orange-500 transition-colors">{s.name}</h3>
                              <p className="text-sm text-zinc-500">{s.goal}</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-zinc-700 group-hover:text-orange-500 transition-all" />
                          </div>
                          <div className="mt-4 flex gap-2">
                            <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 border-none">{s.age} anos</Badge>
                            <Badge variant="secondary" className="bg-zinc-800 text-zinc-400 border-none">{s.weight}kg</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    {students.length === 0 && (
                      <div className="col-span-full text-center py-12 border-2 border-dashed border-zinc-800 rounded-2xl">
                        <Users className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                        <p className="text-zinc-500">Nenhum aluno encontrado.</p>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <StudentProfile 
                  student={selectedStudent} 
                  evaluations={evaluations}
                  workouts={workouts}
                  onBack={() => setSelectedStudent(null)}
                  onUpdate={() => fetchStudentData(selectedStudent.id)}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
        active 
          ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' 
          : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
      }`}
    >
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </button>
  );
}

function StatCard({ title, value, icon, description }: { title: string, value: string, icon: React.ReactNode, description: string }) {
  return (
    <Card className="bg-zinc-900 border-zinc-800 text-white overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        {icon}
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-zinc-400">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
        <p className="text-xs text-zinc-500 mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function AddStudentDialog({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Masculino',
    weight: '',
    height: '',
    goal: 'Hipertrofia'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        age: Number(formData.age),
        weight: Number(formData.weight),
        height: Number(formData.height)
      })
    });
    onAdded();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl">
          <UserPlus className="w-4 h-4 mr-2" />
          Novo Aluno
        </Button>
      } />
      <DialogContent className="bg-zinc-900 border-zinc-800 text-white sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Cadastrar Novo Aluno</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Nome Completo</label>
            <Input 
              required
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="bg-zinc-800 border-zinc-700" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Idade</label>
              <Input 
                type="number" 
                required
                value={formData.age}
                onChange={e => setFormData({...formData, age: e.target.value})}
                className="bg-zinc-800 border-zinc-700" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sexo</label>
              <Select onValueChange={(v: string) => setFormData({...formData, gender: v})}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-800 border-zinc-700 text-white">
                  <SelectItem value="Masculino">Masculino</SelectItem>
                  <SelectItem value="Feminino">Feminino</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Peso (kg)</label>
              <Input 
                type="number" 
                step="0.1"
                required
                value={formData.weight}
                onChange={e => setFormData({...formData, weight: e.target.value})}
                className="bg-zinc-800 border-zinc-700" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Altura (cm)</label>
              <Input 
                type="number" 
                required
                value={formData.height}
                onChange={e => setFormData({...formData, height: e.target.value})}
                className="bg-zinc-800 border-zinc-700" 
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Objetivo</label>
            <Select onValueChange={(v: string) => setFormData({...formData, goal: v})}>
              <SelectTrigger className="bg-zinc-800 border-zinc-700">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700 text-white">
                <SelectItem value="Hipertrofia">Hipertrofia</SelectItem>
                <SelectItem value="Emagrecimento">Emagrecimento</SelectItem>
                <SelectItem value="Condicionamento">Condicionamento</SelectItem>
                <SelectItem value="Saúde">Saúde</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600">Cadastrar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditWorkoutDialog({ workout, onUpdated }: { workout: Workout, onUpdated: () => void }) {
  const [open, setOpen] = useState(false);
  const [exercises, setExercises] = useState<Exercise[]>([...workout.exercises]);

  const handleUpdateExercise = (index: number, field: keyof Exercise, value: string | number) => {
    const newExercises = [...exercises];
    newExercises[index] = { ...newExercises[index], [field]: value };
    setExercises(newExercises);
  };

  const handleSave = async () => {
    await fetch(`/api/workouts/${workout.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exercises })
    });
    onUpdated();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-orange-500">
          <Edit2 className="w-4 h-4" />
        </Button>
      } />
      <DialogContent className="bg-zinc-900 border-zinc-800 text-white sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Exercícios - Treino {workout.division}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-4 py-4">
            {exercises.map((ex, idx) => (
              <div key={idx} className="p-4 bg-zinc-800/50 rounded-xl border border-zinc-800 space-y-3">
                <div className="font-medium text-orange-500">{ex.name}</div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase">Séries</label>
                    <Input 
                      type="number" 
                      value={ex.sets} 
                      onChange={e => handleUpdateExercise(idx, 'sets', Number(e.target.value))}
                      className="bg-zinc-800 border-zinc-700 h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase">Reps</label>
                    <Input 
                      value={ex.reps} 
                      onChange={e => handleUpdateExercise(idx, 'reps', e.target.value)}
                      className="bg-zinc-800 border-zinc-700 h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-500 uppercase">Carga (kg)</label>
                    <Input 
                      type="number" 
                      value={ex.load} 
                      onChange={e => handleUpdateExercise(idx, 'load', Number(e.target.value))}
                      className="bg-zinc-800 border-zinc-700 h-8 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button onClick={handleSave} className="w-full bg-orange-500 hover:bg-orange-600">Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StudentProfile({ student, evaluations, workouts, onBack, onUpdate }: { 
  student: Student, 
  evaluations: Evaluation[], 
  workouts: Workout[], 
  onBack: () => void,
  onUpdate: () => void 
}) {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDeleteWorkout = async (workoutId: string) => {
    if (confirm('Tem certeza que deseja excluir este treino?')) {
      await fetch(`/api/workouts/${workoutId}`, { method: 'DELETE' });
      onUpdate();
    }
  };

  const handleGenerateAIWorkout = async () => {
    setIsGenerating(true);
    const lastEval = evaluations[0] || { imc: 0, bodyFat: 0 };
    const suggestion = await generateWorkoutSuggestion({
      ...student,
      imc: lastEval.imc,
      bodyFat: lastEval.bodyFat
    });

    if (suggestion && suggestion.workouts) {
      for (const w of suggestion.workouts) {
        await fetch('/api/workouts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId: student.id,
            division: w.division,
            exercises: w.exercises
          })
        });
      }
      onUpdate();
    }
    setIsGenerating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-zinc-400">
          Voltar
        </Button>
        <h1 className="text-3xl font-bold">{student.name}</h1>
        <Badge className="bg-orange-500/20 text-orange-500 border-none">{student.goal}</Badge>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-zinc-900 border-zinc-800 p-1">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="evaluations">Avaliações</TabsTrigger>
          <TabsTrigger value="workouts">Treinos</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-zinc-900 border-zinc-800 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-zinc-500 uppercase">Peso Atual</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{evaluations[0]?.weight || student.weight} kg</div>
              </CardContent>
            </Card>
            <Card className="bg-zinc-900 border-zinc-800 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-zinc-500 uppercase">IMC</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{evaluations[0]?.imc.toFixed(1) || 'N/A'}</div>
              </CardContent>
            </Card>
            <Card className="bg-zinc-900 border-zinc-800 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-zinc-500 uppercase">% Gordura</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{evaluations[0]?.bodyFat || 'N/A'}%</div>
              </CardContent>
            </Card>
            <Card className="bg-zinc-900 border-zinc-800 text-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs text-zinc-500 uppercase">Massa Magra</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{evaluations[0]?.leanMass || 'N/A'} kg</div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-zinc-900 border-zinc-800 text-white">
            <CardHeader>
              <CardTitle>Evolução de Peso</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart data={evaluations.map(e => ({ date: new Date(e.date).toLocaleDateString(), weight: e.weight })).reverse()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={12} />
                  <YAxis stroke="#71717a" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46' }}
                    itemStyle={{ color: '#f97316' }}
                  />
                  <Line type="monotone" dataKey="weight" stroke="#f97316" strokeWidth={2} />
                </RechartsLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="evaluations" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Histórico de Avaliações</h2>
            <AddEvaluationDialog studentId={student.id} onAdded={onUpdate} />
          </div>
          <Card className="bg-zinc-900 border-zinc-800 text-white">
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Data</TableHead>
                  <TableHead className="text-zinc-400">Peso</TableHead>
                  <TableHead className="text-zinc-400">IMC</TableHead>
                  <TableHead className="text-zinc-400">% Gordura</TableHead>
                  <TableHead className="text-zinc-400">Braço</TableHead>
                  <TableHead className="text-zinc-400">Cintura</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {evaluations.map(e => (
                  <TableRow key={e.id} className="border-zinc-800 hover:bg-zinc-800/50">
                    <TableCell>{new Date(e.date).toLocaleDateString()}</TableCell>
                    <TableCell>{e.weight} kg</TableCell>
                    <TableCell>{e.imc.toFixed(1)}</TableCell>
                    <TableCell>{e.bodyFat}%</TableCell>
                    <TableCell>{e.measures.arm} cm</TableCell>
                    <TableCell>{e.measures.waist} cm</TableCell>
                  </TableRow>
                ))}
                {evaluations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-zinc-500">Nenhuma avaliação registrada.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="workouts" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Fichas de Treino</h2>
            <div className="flex gap-2">
              <Button 
                onClick={handleGenerateAIWorkout} 
                disabled={isGenerating}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {isGenerating ? 'Gerando...' : 'Sugestão IA'}
              </Button>
              <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Novo Treino
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {workouts.map(w => (
              <Card key={w.id} className="bg-zinc-900 border-zinc-800 text-white">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Treino {w.division}</CardTitle>
                    <CardDescription className="text-zinc-500">Atualizado em {new Date(w.updatedAt).toLocaleDateString()}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-zinc-800 text-zinc-400 border-none">{w.exercises.length} Exercícios</Badge>
                    <EditWorkoutDialog workout={w} onUpdated={onUpdate} />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-zinc-500 hover:text-red-500"
                      onClick={() => handleDeleteWorkout(w.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px] pr-4">
                    <div className="space-y-4">
                      {w.exercises.map((ex, i) => (
                        <div key={i} className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold">{ex.name}</h4>
                            <Badge variant="outline" className="border-orange-500/50 text-orange-500">{ex.load}</Badge>
                          </div>
                          <div className="flex gap-4 text-sm text-zinc-400">
                            <span>{ex.sets} Séries</span>
                            <span>{ex.reps} Reps</span>
                          </div>
                          {ex.notes && <p className="mt-2 text-xs text-zinc-500 italic">{ex.notes}</p>}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            ))}
            {workouts.length === 0 && (
              <div className="col-span-full text-center py-12 border-2 border-dashed border-zinc-800 rounded-2xl">
                <Dumbbell className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">Nenhum treino cadastrado.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AddEvaluationDialog({ studentId, onAdded }: { studentId: string, onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    bodyFat: '',
    arm: '',
    chest: '',
    waist: '',
    hips: '',
    leg: '',
    deadlift: '',
    pullups: '',
    benchPress: '',
    squat: '',
    vo2Max: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(formData.weight);
    const h = Number(formData.height) / 100;
    const imc = w / (h * h);
    const bodyFat = Number(formData.bodyFat);
    const leanMass = w * (1 - bodyFat / 100);

    await fetch('/api/evaluations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId,
        weight: w,
        height: Number(formData.height),
        imc,
        bodyFat,
        leanMass: Number(leanMass.toFixed(1)),
        measures: {
          arm: Number(formData.arm),
          chest: Number(formData.chest),
          waist: Number(formData.waist),
          hips: Number(formData.hips),
          leg: Number(formData.leg)
        },
        performance: {
          deadlift: Number(formData.deadlift),
          pullups: Number(formData.pullups),
          benchPress: Number(formData.benchPress),
          squat: Number(formData.squat),
          vo2Max: Number(formData.vo2Max)
        }
      })
    });
    onAdded();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button variant="outline" className="border-zinc-800 text-zinc-400 hover:text-white">
          Nova Avaliação
        </Button>
      } />
      <DialogContent className="bg-zinc-900 border-zinc-800 text-white sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Nova Avaliação Física</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[80vh] pr-4">
          <form onSubmit={handleSubmit} className="space-y-6 py-4">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-orange-500 uppercase tracking-wider">Composição Corporal</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Peso (kg)</label>
                  <Input type="number" step="0.1" required value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Altura (cm)</label>
                  <Input type="number" required value={formData.height} onChange={e => setFormData({...formData, height: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">% Gordura</label>
                  <Input type="number" step="0.1" required value={formData.bodyFat} onChange={e => setFormData({...formData, bodyFat: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-orange-500 uppercase tracking-wider">Medidas (cm)</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Braço</label>
                  <Input type="number" value={formData.arm} onChange={e => setFormData({...formData, arm: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Peito</label>
                  <Input type="number" value={formData.chest} onChange={e => setFormData({...formData, chest: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Cintura</label>
                  <Input type="number" value={formData.waist} onChange={e => setFormData({...formData, waist: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Quadril</label>
                  <Input type="number" value={formData.hips} onChange={e => setFormData({...formData, hips: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Perna</label>
                  <Input type="number" value={formData.leg} onChange={e => setFormData({...formData, leg: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-orange-500 uppercase tracking-wider">Performance e Cargas</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Lev. Terra (kg)</label>
                  <Input type="number" value={formData.deadlift} onChange={e => setFormData({...formData, deadlift: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Barra Fixa (reps)</label>
                  <Input type="number" value={formData.pullups} onChange={e => setFormData({...formData, pullups: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Supino Reto (kg)</label>
                  <Input type="number" value={formData.benchPress} onChange={e => setFormData({...formData, benchPress: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-zinc-500 uppercase">Agachamento (kg)</label>
                  <Input type="number" value={formData.squat} onChange={e => setFormData({...formData, squat: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-xs text-zinc-500 uppercase">VO2 Máximo (ml/kg/min)</label>
                  <Input type="number" step="0.1" value={formData.vo2Max} onChange={e => setFormData({...formData, vo2Max: e.target.value})} className="bg-zinc-800 border-zinc-700" />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600">Salvar Avaliação Completa</Button>
            </DialogFooter>
          </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

const mockChartData = [
  { name: 'Jan', value: 400 },
  { name: 'Fev', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Abr', value: 800 },
  { name: 'Mai', value: 500 },
  { name: 'Jun', value: 900 },
];
