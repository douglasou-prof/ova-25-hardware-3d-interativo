import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Battery,
  Boxes,
  Camera,
  CheckCircle2,
  CircuitBoard,
  Cpu,
  Gauge,
  HardDrive,
  Info,
  Lightbulb,
  ListChecks,
  MemoryStick,
  Monitor,
  MousePointerClick,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  Workflow,
  Wrench,
} from 'lucide-react'
import { Layout } from './components/Layout'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { Scene3D, type ComponentId } from './components/Scene3D'
import { ovaConfig } from './ova.config'

type Componente = {
  id: ComponentId
  nome: string
  curto: string
  posicao: string
  Icone: typeof Cpu
  gradiente: string
  chip: string
  funcao: string
  manutencao: string
  falha: string
  fluxo: string
}

const COMPONENTES: Componente[] = [
  {
    id: 'cpu',
    nome: 'Soquete da CPU + dissipador',
    curto: 'CPU',
    posicao: 'Centro-esquerda da placa',
    Icone: Cpu,
    gradiente: 'from-sky-500 to-blue-600',
    chip: 'bg-sky-100 text-sky-800',
    funcao:
      'O soquete recebe o processador e o conecta ao barramento. A CPU executa instruções e cálculos, e o dissipador de aletas espalha o calor para o ar.',
    manutencao:
      'Troque a pasta térmica a cada 2 ou 3 anos, limpe as aletas com ar comprimido e confira se a alavanca do soquete está travada.',
    falha:
      'Superaquecimento, desligamentos repentinos, bipes de erro e ausência de POST — o PC liga, mas não inicia.',
    fluxo: 'CPU ↔ RAM: instruções e dados vão e voltam pela memória. CPU ↔ PCIe: a CPU envia comandos de renderização para a GPU.',
  },
  {
    id: 'ram',
    nome: 'Memória RAM (pentes e slots)',
    curto: 'RAM',
    posicao: 'Centro-direita, ao lado da CPU',
    Icone: MemoryStick,
    gradiente: 'from-violet-500 to-fuchsia-600',
    chip: 'bg-violet-100 text-violet-800',
    funcao:
      'Memória volátil de trabalho: guarda os programas e os dados em uso. Os slots DDR4/DDR5 costumam operar em dual channel quando os dois são ocupados.',
    manutencao:
      'Encaixe o pente até os clipes estalarem, limpe os contatos com álcool isopropílico e teste um pente por vez se aparecerem erros.',
    falha:
      'Tela azul, travamentos, bipes de memória e o computador não completa o POST.',
    fluxo: 'RAM ↔ CPU: leituras e gravações constantes. Armazenamento → RAM: os programas são carregados do SSD/HDD para a memória antes de rodar.',
  },
  {
    id: 'pcie',
    nome: 'Slot PCIe + placa de vídeo',
    curto: 'GPU',
    posicao: 'Parte frontal, faixa horizontal',
    Icone: Monitor,
    gradiente: 'from-emerald-500 to-teal-600',
    chip: 'bg-emerald-100 text-emerald-800',
    funcao:
      'Barramento serial de alta velocidade para GPU, SSD NVMe e placas de rede. A placa de vídeo gera a imagem que vai para o monitor.',
    manutencao:
      'Fixe a placa com o parafuso do gabinete, limpe os contatos e confirme os conectores de energia PCIe da fonte.',
    falha: 'Sem imagem, artefatos na tela, queda de FPS e, em alguns casos, o sistema nem inicializa.',
    fluxo: 'CPU → PCIe → GPU: comandos de renderização. GPU → monitor: sinal de vídeo. SSD NVMe → PCIe → CPU: dados do disco.',
  },
  {
    id: 'chipset',
    nome: 'Chipset (PCH)',
    curto: 'Chipset',
    posicao: 'Canto direito da placa',
    Icone: CircuitBoard,
    gradiente: 'from-amber-500 to-orange-600',
    chip: 'bg-amber-100 text-amber-900',
    funcao:
      'Concentrador que gerencia portas USB, SATA, áudio e PCIe secundário, fazendo a ponte entre os periféricos e a CPU.',
    manutencao:
      'Não force o dissipador; mantenha o fluxo de ar do gabinete e atualize os drivers do chipset pelo site do fabricante da placa.',
    falha: 'Portas USB ou SATA param de funcionar, discos somem e alguns periféricos deixam de ser reconhecidos.',
    fluxo: 'Periféricos → chipset → CPU: os dados chegam pelo chipset. CPU → chipset → periféricos: as respostas voltam pelo mesmo caminho.',
  },
  {
    id: 'bateria',
    nome: 'Bateria CR2032 (CMOS)',
    curto: 'Bateria',
    posicao: 'Canto traseiro esquerdo',
    Icone: Battery,
    gradiente: 'from-slate-500 to-slate-700',
    chip: 'bg-slate-200 text-slate-800',
    funcao:
      'Mantém o relógio em tempo real (RTC) e as configurações da BIOS/UEFI enquanto o computador está desligado da tomada.',
    manutencao:
      'Troque a cada 3 a 5 anos, com o PC desligado da tomada, respeitando a polaridade: o lado “+” fica para cima.',
    falha:
      'O relógio atrasa a cada desligamento, as configurações voltam ao padrão e aparece a mensagem “CMOS checksum error”.',
    fluxo: 'Bateria → chip da BIOS: alimenta a memória CMOS, que guarda data, hora e ajustes de boot.',
  },
  {
    id: 'bios',
    nome: 'Chip da BIOS/UEFI',
    curto: 'BIOS',
    posicao: 'Traseira, ao lado da bateria',
    Icone: HardDrive,
    gradiente: 'from-rose-500 to-pink-600',
    chip: 'bg-rose-100 text-rose-800',
    funcao:
      'Firmware gravado no chip que testa o hardware no POST, inicializa os componentes e entrega o controle ao sistema operacional.',
    manutencao:
      'Atualize só quando necessário, com nobreak e seguindo o manual da placa-mãe. Nunca desligue o PC durante a gravação.',
    falha:
      'O computador não inicializa, emite bipes, mostra tela preta ou entra em loop de reinício.',
    fluxo: 'BIOS → CPU → RAM → disco: a sequência de boot que termina no carregamento do sistema operacional.',
  },
]

const QUIZ = [
  {
    id: 'q1',
    pergunta: 'Clique no chipset (PCH) da placa-mãe.',
    resposta: 'chipset' as ComponentId,
    dica: 'O chipset fica no canto direito da placa, com um dissipador pequeno de aletas.',
    explicacao: 'Isso! O chipset (PCH) concentra USB, SATA e PCIe secundário.',
  },
  {
    id: 'q2',
    pergunta: 'Onde ficam os pentes de memória RAM?',
    resposta: 'ram' as ComponentId,
    dica: 'Procure dois slots compridos lado a lado, logo à direita da CPU.',
    explicacao: 'Correto: são dois pentes em slots compridos ao lado da CPU.',
  },
  {
    id: 'q3',
    pergunta: 'Clique no componente que guarda a BIOS/UEFI.',
    resposta: 'bios' as ComponentId,
    dica: 'É o chip preto pequeno na parte traseira, perto da bateria CR2032.',
    explicacao: 'Isso mesmo: o chip da BIOS guarda o firmware que inicia o computador.',
  },
]

const PONTOS_EXPLORACAO = 5
const PONTOS_QUIZ = 10
const PONTOS_TOTAL = COMPONENTES.length * PONTOS_EXPLORACAO + QUIZ.length * PONTOS_QUIZ

function BlocoFicha({
  titulo,
  texto,
  Icone,
  cor,
}: {
  titulo: string
  texto: string
  Icone: typeof Cpu
  cor: string
}) {
  return (
    <div className={`rounded-xl p-2.5 ${cor}`}>
      <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wide">
        <Icone size={13} aria-hidden="true" /> {titulo}
      </p>
      <p className="mt-1 text-xs font-semibold leading-relaxed">{texto}</p>
    </div>
  )
}

function FichaComponente({
  componente,
  className = '',
}: {
  componente: Componente | null
  className?: string
}) {
  return (
    <Card className={className}>
      <SectionTitle
        icon={<Info size={18} />}
        title="Ficha do componente"
        hint={componente ? 'Forma, posição e função' : 'Escolha um componente para começar'}
      />
      <div aria-live="polite">
        {componente ? (
          <div className="animate-pop">
            <div className="flex items-center gap-3">
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${componente.gradiente} text-white shadow-lift`}
                aria-hidden="true"
              >
                <componente.Icone size={24} />
              </span>
              <div className="min-w-0">
                <h3 className="break-words text-base font-black leading-tight text-slate-900">{componente.nome}</h3>
                <span className={`chip mt-1 ${componente.chip}`}>
                  <Target size={11} aria-hidden="true" /> {componente.posicao}
                </span>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <BlocoFicha titulo="Função" texto={componente.funcao} Icone={Sparkles} cor="bg-brand-50 text-brand-900" />
              <BlocoFicha
                titulo="Dica de manutenção"
                texto={componente.manutencao}
                Icone={Wrench}
                cor="bg-amber-50 text-amber-900"
              />
              <BlocoFicha
                titulo="O que acontece se falhar"
                texto={componente.falha}
                Icone={AlertTriangle}
                cor="bg-rose-50 text-rose-900"
              />
              <BlocoFicha
                titulo="Fluxo de dados"
                texto={componente.fluxo}
                Icone={Workflow}
                cor="bg-sky-50 text-sky-900"
              />
            </div>
          </div>
        ) : (
          <div className="grid place-items-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
            <MousePointerClick size={28} className="text-brand-500" aria-hidden="true" />
            <p className="mt-2 text-sm font-extrabold text-slate-800">Toque em um componente da placa 3D</p>
            <p className="mt-1 text-xs text-slate-600">
              Você também pode usar a lista de componentes abaixo para abrir a ficha.
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}

export default function App() {
  const [selected, setSelected] = useState<ComponentId | null>(null)
  const [autoRotate, setAutoRotate] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)
  const [explorados, setExplorados] = useState<ComponentId[]>([])

  const [quizIndice, setQuizIndice] = useState(0)
  const [quizPontos, setQuizPontos] = useState(0)
  const [quizAcertos, setQuizAcertos] = useState(0)
  const [quizTentativas, setQuizTentativas] = useState(0)
  const [quizStatus, setQuizStatus] = useState<'inativo' | 'aguardando' | 'acertou' | 'errou' | 'fim'>('inativo')

  const componente = COMPONENTES.find((item) => item.id === selected) ?? null
  const pergunta = QUIZ[quizIndice]
  const ultima = quizIndice === QUIZ.length - 1
  const encerrado = quizStatus === 'fim'
  const score = explorados.length * PONTOS_EXPLORACAO + quizPontos

  const selecionar = (id: ComponentId) => {
    setSelected(id)
    setExplorados((atual) => (atual.includes(id) ? atual : [...atual, id]))

    if (quizStatus === 'aguardando' || quizStatus === 'errou') {
      if (id === pergunta.resposta) {
        if (quizTentativas === 0) setQuizPontos((valor) => valor + PONTOS_QUIZ)
        setQuizAcertos((valor) => valor + 1)
        setQuizStatus('acertou')
      } else {
        setQuizTentativas((valor) => valor + 1)
        setQuizStatus('errou')
      }
    }
  }

  const proximaPergunta = () => {
    if (ultima) {
      setQuizStatus('fim')
      return
    }
    setQuizIndice((valor) => valor + 1)
    setQuizTentativas(0)
    setQuizStatus('aguardando')
  }

  const refazerQuiz = () => {
    setQuizIndice(0)
    setQuizPontos(0)
    setQuizAcertos(0)
    setQuizTentativas(0)
    setQuizStatus('inativo')
  }

  const iniciarQuiz = () => {
    setQuizIndice(0)
    setQuizTentativas(0)
    setQuizStatus('aguardando')
  }

  const reiniciar = () => {
    setSelected(null)
    setAutoRotate(false)
    setExplorados([])
    setResetSignal((valor) => valor + 1)
    refazerQuiz()
  }

  const resetarCamera = () => setResetSignal((valor) => valor + 1)

  const clicado = COMPONENTES.find((item) => item.id === selected)

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="min-w-0">
          <span className="chip bg-brand-100 text-brand-700">Bloco F · Manutenção e Arquitetura de Computadores</span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={PONTOS_TOTAL} />
          <RestartButton onClick={reiniciar} />
        </div>
      </div>

      <Card className="mb-4">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div className="min-w-0">
            <SectionTitle
              icon={<Target size={18} />}
              title="Mini-quiz 3D"
              hint="Clique no componente certo na cena ou na lista lateral."
            />

            {quizStatus === 'inativo' ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <p className="text-sm leading-relaxed text-slate-700">
                  Três desafios para localizar componentes na placa-mãe. Cada acerto de primeira vale{' '}
                  {PONTOS_QUIZ} pontos — e cada componente explorado vale {PONTOS_EXPLORACAO}.
                </p>
                <PrimaryButton type="button" onClick={iniciarQuiz} className="shrink-0">
                  <Play size={16} aria-hidden="true" /> Começar quiz
                </PrimaryButton>
              </div>
            ) : encerrado ? (
              <Feedback status="correct" title="Quiz concluído!">
                Você acertou <strong>{quizAcertos}</strong> de {QUIZ.length} alvos e somou <strong>{quizPontos}</strong>{' '}
                pontos no quiz.{' '}
                {quizAcertos === QUIZ.length
                  ? 'Excelente! Você já localiza os componentes na placa-mãe.'
                  : 'Gire a placa e revise as fichas para memorizar as posições.'}
              </Feedback>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip bg-brand-100 text-brand-700">
                    Pergunta {quizIndice + 1} de {QUIZ.length}
                  </span>
                  <span className="chip bg-slate-100 text-slate-700">
                    {quizTentativas > 0 ? 'Nova tentativa valendo 0 ponto' : 'Vale 10 pontos'}
                  </span>
                </div>

                <p className="mt-2 text-lg font-black leading-tight text-slate-900">{pergunta.pergunta}</p>

                <div className="mt-3">
                  {quizStatus === 'errou' ? (
                    <Feedback status="wrong" title="Ainda não é esse">
                      Você clicou em <strong>{clicado?.nome ?? 'outro componente'}</strong>. Tente de novo e observe a
                      dica.
                      <div className="mt-2">
                        <Hint>{pergunta.dica}</Hint>
                      </div>
                    </Feedback>
                  ) : quizStatus === 'acertou' ? (
                    <Feedback status="correct" title="Acertou o alvo!">
                      {pergunta.explicacao}{' '}
                      {quizTentativas === 0 ? `Você ganhou ${PONTOS_QUIZ} pontos.` : 'Como houve tentativa anterior, esta valeu 0 ponto.'}
                    </Feedback>
                  ) : (
                    <Hint>
                      Gire a placa e observe as formas: dissipadores de aletas, slots compridos, cilindros e chips
                      pequenos. O último componente selecionado fica destacado em azul.
                    </Hint>
                  )}
                </div>

                {quizStatus === 'acertou' ? (
                  <div className="mt-3">
                    <PrimaryButton type="button" onClick={proximaPergunta}>
                      {ultima ? 'Ver resultado' : 'Próxima pergunta'} <ArrowRight size={16} aria-hidden="true" />
                    </PrimaryButton>
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="space-y-3">
            <Progress value={quizAcertos} max={QUIZ.length} label="Alvos encontrados no quiz" />
            {encerrado ? (
              <GhostButton type="button" onClick={refazerQuiz}>
                <RotateCcw size={16} aria-hidden="true" /> Refazer quiz
              </GhostButton>
            ) : (
              <p className="flex items-start gap-1.5 rounded-xl bg-amber-50 px-2.5 py-2 text-[11px] font-semibold text-amber-900">
                <Lightbulb size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                {quizStatus === 'inativo'
                  ? `Explore as seis fichas: cada componente vale ${PONTOS_EXPLORACAO} pontos.`
                  : 'Gire a placa e use as pistas da forma de cada componente.'}
              </p>
            )}
            {explorados.length === COMPONENTES.length ? (
              <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 py-2 text-[11px] font-extrabold text-emerald-800">
                <Trophy size={13} aria-hidden="true" /> Todos os componentes explorados!
              </p>
            ) : (
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Gauge size={13} aria-hidden="true" /> {COMPONENTES.length - explorados.length} componentes ainda não
                explorados
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="min-w-0 space-y-4">
          <Card>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <SectionTitle
                icon={<Boxes size={18} />}
                title="Placa-mãe em 3D"
                hint="Arraste para girar, use o zoom e clique nos componentes."
              />
              <div className="flex flex-wrap gap-2">
                <GhostButton type="button" onClick={resetarCamera} aria-label="Reiniciar a posição da câmera">
                  <Camera size={16} aria-hidden="true" /> Reiniciar câmera
                </GhostButton>
                <GhostButton
                  type="button"
                  onClick={() => setAutoRotate((valor) => !valor)}
                  aria-pressed={autoRotate}
                  aria-label={autoRotate ? 'Pausar a rotação automática' : 'Iniciar a rotação automática'}
                  className={autoRotate ? 'border-brand-300 bg-brand-50 text-brand-800' : ''}
                >
                  {autoRotate ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  {autoRotate ? 'Pausar giro' : 'Girar automaticamente'}
                </GhostButton>
              </div>
            </div>

            {quizStatus !== 'inativo' && quizStatus !== 'fim' ? (
              <div
                className={`mb-3 flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                  quizStatus === 'acertou'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : quizStatus === 'errou'
                      ? 'border-rose-200 bg-rose-50 text-rose-900'
                      : 'border-brand-200 bg-brand-50 text-brand-900'
                }`}
              >
                <Target size={14} aria-hidden="true" />
                <span className="text-[11px] font-black uppercase tracking-wide">
                  Quiz {quizIndice + 1}/{QUIZ.length}
                </span>
                <span className="min-w-0 flex-1">{pergunta.pergunta}</span>
                {quizStatus === 'acertou' ? (
                  <button
                    type="button"
                    onClick={proximaPergunta}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-extrabold text-white transition hover:bg-emerald-700"
                  >
                    {ultima ? 'Ver resultado' : 'Próxima'} <ArrowRight size={14} aria-hidden="true" />
                  </button>
                ) : null}
                {quizStatus === 'errou' ? (
                  <span className="chip bg-rose-100 text-rose-800">Tente de novo</span>
                ) : null}
              </div>
            ) : null}

            <Scene3D
              selected={selected}
              onSelect={selecionar}
              autoRotate={autoRotate}
              resetSignal={resetSignal}
            />

            <div className="mt-3 grid grid-cols-3 gap-2">
              <StatBox label="Explorados" value={`${explorados.length}/${COMPONENTES.length}`} />
              <StatBox label="Acertos no quiz" value={`${quizAcertos}/${QUIZ.length}`} tone="good" />
              <StatBox label="Componente" value={componente ? componente.curto : '—'} tone="warn" />
            </div>
          </Card>

          <FichaComponente componente={componente} className="lg:hidden" />
        </div>

        <div className="min-w-0 space-y-4">
          <FichaComponente componente={componente} className="hidden lg:block" />

          <Card>
            <SectionTitle
              icon={<ListChecks size={18} />}
              title="Componentes da placa"
              hint="Clique para destacar na cena 3D"
            />
            <div className="space-y-2">
              {COMPONENTES.map((item) => {
                const ativo = item.id === selected
                const explorado = explorados.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selecionar(item.id)}
                    aria-pressed={ativo}
                    aria-label={`Destacar ${item.nome} na placa-mãe`}
                    className={`flex min-h-[44px] w-full items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left transition ${
                      ativo
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/40'
                    }`}
                  >
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${item.gradiente} text-white`}
                      aria-hidden="true"
                    >
                      <item.Icone size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-extrabold text-slate-900">{item.nome}</span>
                      <span className="block truncate text-[11px] text-slate-500">{item.posicao}</span>
                    </span>
                    {explorado ? (
                      <CheckCircle2 size={16} className="shrink-0 text-emerald-600" aria-label="Já explorado" />
                    ) : null}
                  </button>
                )
              })}
            </div>
            <div className="mt-3">
              <Progress value={explorados.length} max={COMPONENTES.length} label="Componentes explorados" />
            </div>
          </Card>
        </div>
      </div>

    </Layout>
  )
}
