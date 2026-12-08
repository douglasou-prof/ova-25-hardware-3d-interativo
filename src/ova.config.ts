export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 25,
  slug: "ova-25-hardware-3d-interativo",
  titulo: "Visualizador 3D Interativo de Componentes de Hardware",
  tituloCurto: "Hardware 3D",
  subtitulo: "Gire uma placa-mãe em 3D e clique nos componentes para explorar.",
  disciplina: "Manutenção e Arquitetura de Computadores",
  disciplinasVinculadas: ["Arquitetura de Computadores", "Manutenção de Computadores"],
  descricao:
    "Cena 3D interativa com Three.js representando uma placa-mãe estilizada, com componentes clicáveis (CPU, RAM, PCIe, chipset e BIOS) que exibem cartões explicativos ao girar e clicar.",
  objetivos: [
    "Localizar componentes em uma placa-mãe.",
    "Relacionar forma, posição e função dos componentes.",
    "Explorar modelos tridimensionais como recurso de estudo.",
    "Descrever o fluxo de dados entre os componentes.",
  ],
  publico: 'Estudantes de 14 a 17 anos (Ensino Médio Técnico)',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-25-hardware-3d-interativo",
}
