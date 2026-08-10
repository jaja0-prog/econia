import React from 'react'
import { Link } from 'react-router-dom'

const FEATURES = [
  {
    icon: 'fa-wand-magic-sparkles',
    title: 'Gerador de anúncios com IA',
    description: 'Crie títulos e descrições profissionais, otimizados para SEO e conversão, sem inventar características do seu produto.',
  },
  {
    icon: 'fa-brain',
    title: 'Inteligência de produtos',
    description: 'Descubra oportunidades de venda com o Opportunity Score, calculado a partir de demanda, tendência, concorrência e margem.',
  },
  {
    icon: 'fa-magnifying-glass-chart',
    title: 'Análise de concorrência',
    description: 'Compare título, preço, avaliações e conteúdo dos concorrentes com um ranking objetivo de SEO, oferta e potencial.',
  },
  {
    icon: 'fa-arrow-trend-up',
    title: 'Tendências de mercado',
    description: 'Acompanhe a evolução de interesse por palavras-chave e identifique produtos em alta antes da concorrência.',
  },
  {
    icon: 'fa-calculator',
    title: 'Calculadora de lucro',
    description: 'Simule margem, ROI e break-even com cenários conservador, realista e otimista antes de definir seu preço.',
  },
  {
    icon: 'fa-robot',
    title: 'Assistente de IA',
    description: 'Converse com o EcomAI Assistant para tirar dúvidas sobre seus produtos, anúncios e estratégia de preço.',
  },
]

const STEPS = [
  { step: '1', title: 'Informe o produto', description: 'Descreva as características reais do seu produto.' },
  { step: '2', title: 'Pesquise o mercado', description: 'Veja concorrência, tendências e palavras-chave disponíveis.' },
  { step: '3', title: 'Gere o anúncio', description: 'A IA cria título e descrição otimizados com base nos dados.' },
  { step: '4', title: 'Publique com confiança', description: 'Copie o anúncio pronto com preço recomendado e score de qualidade.' },
]

const FAQS = [
  {
    q: 'Os dados de mercado são reais?',
    a: 'Enquanto as integrações oficiais (Mercado Livre, Google Trends) não estiverem configuradas para sua conta, o EcomAI utiliza dados de demonstração claramente identificados. A arquitetura já está pronta para substituir esses dados por fontes reais.',
  },
  {
    q: 'A IA inventa características do meu produto?',
    a: 'Não. Nossos prompts são construídos para nunca adicionar informações que você não forneceu — nem mesmo termos como "frete grátis" ou "promoção", a menos que você os informe.',
  },
  {
    q: 'Funciona para Mercado Livre e Shopee?',
    a: 'Sim. Você pode gerar conteúdo com boas práticas específicas para cada plataforma ou em formato universal.',
  },
  {
    q: 'Preciso conectar minha conta do marketplace?',
    a: 'Não é obrigatório para começar a usar o gerador de anúncios e a calculadora de lucro. A conexão com marketplaces é necessária apenas para dados reais de concorrência e vendas.',
  },
]

export default function LandingPage() {
  return (
    <div className="bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <i className="fas fa-bolt text-white text-sm" />
            </div>
            <span className="font-bold text-lg">EcomAI</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600 dark:text-gray-300">
            <a href="#como-funciona" className="hover:text-brand-600">Como funciona</a>
            <a href="#recursos" className="hover:text-brand-600">Recursos</a>
            <a href="#faq" className="hover:text-brand-600">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-brand-600">Entrar</Link>
            <Link to="/signup" className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg transition-colors">
              Começar agora
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 py-20 md:py-28 text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 mb-6">
          <i className="fas fa-sparkles" /> Inteligência artificial para vendedores de e-commerce
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Venda melhor usando inteligência de mercado e IA.
        </h1>
        <p className="mt-6 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Crie anúncios profissionais, descubra oportunidades, analise concorrentes e encontre preços mais
          competitivos em um único lugar.
        </p>
        <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/signup"
            className="w-full sm:w-auto text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Começar agora <i className="fas fa-arrow-right ml-1.5" />
          </Link>
          <a
            href="#recursos"
            className="w-full sm:w-auto text-sm font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 px-6 py-3 rounded-lg transition-colors"
          >
            Conhecer a plataforma
          </a>
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="max-w-6xl mx-auto px-6 py-16 border-t border-gray-100 dark:border-gray-800">
        <h2 className="text-2xl font-bold text-center mb-12">Como funciona</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {STEPS.map((s) => (
            <div key={s.step} className="text-center">
              <div className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold mx-auto mb-4">
                {s.step}
              </div>
              <h3 className="font-semibold text-sm mb-1.5">{s.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recursos */}
      <section id="recursos" className="max-w-6xl mx-auto px-6 py-16 border-t border-gray-100 dark:border-gray-800">
        <h2 className="text-2xl font-bold text-center mb-3">Recursos</h2>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-12 max-w-xl mx-auto">
          Tudo que você precisa para pesquisar, criar e otimizar seus anúncios em um único lugar.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-xl border border-gray-200 dark:border-gray-800 p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-4">
                <i className={`fas ${f.icon}`} />
              </div>
              <h3 className="font-semibold mb-1.5">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-6 py-16 border-t border-gray-100 dark:border-gray-800">
        <h2 className="text-2xl font-bold text-center mb-10">Perguntas frequentes</h2>
        <div className="space-y-4">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-xl border border-gray-200 dark:border-gray-800 p-4 open:bg-gray-50 dark:open:bg-gray-900">
              <summary className="flex items-center justify-between cursor-pointer font-medium text-sm">
                {f.q}
                <i className="fas fa-chevron-down text-xs text-gray-400 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center border-t border-gray-100 dark:border-gray-800">
        <h2 className="text-3xl font-bold mb-4">Pronto para vender com inteligência?</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Crie sua conta gratuita e comece a otimizar seus anúncios agora.</p>
        <Link
          to="/signup"
          className="text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-8 py-3.5 rounded-lg transition-colors inline-block"
        >
          Começar agora
        </Link>
      </section>

      <footer className="border-t border-gray-100 dark:border-gray-800 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} EcomAI. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  )
}
