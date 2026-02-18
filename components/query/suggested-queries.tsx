"use client";

import { TrendingUp, BarChart3, PieChart, Users, LucideIcon } from "lucide-react";
import { useQueryStore } from "@/lib/store/query-store";

interface SuggestedQueriesProps {
  onSelect: (query: string) => void;
}

type SuggestionItem = {
  icon: LucideIcon;
  title: string;
  query: string;
};

export function SuggestedQueries({ onSelect }: SuggestedQueriesProps) {
  const { language, messages } = useQueryStore();

  // Get suggested questions from the last assistant message
  const lastAssistantMessage = [...messages].reverse().find((msg) => msg.type === "assistant");
  const suggestedQuestions = lastAssistantMessage?.suggestedQuestions || [];

  if (suggestedQuestions.length === 0) {
    // Fallback to placeholder suggestions
    const suggestionsByLanguage: Record<string, SuggestionItem[]> = {
      English: [
        {
          icon: TrendingUp,
          title: "Claims Payout Analysis",
          query: "Show total claims payout by region for the last quarter",
        },
        {
          icon: Users,
          title: "Agent Performance",
          query: "Identify agents with the highest policy sales vs claim ratio",
        },
        {
          icon: PieChart,
          title: "Policy Distribution",
          query: "Break down active policies by insurance type (Auto, Home, Life)",
        },
        {
          icon: BarChart3,
          title: "Fraud Detection",
          query: "List claims flagged as high-risk or with anomalies > $10k",
        },
      ],
      Spanish: [
        {
          icon: TrendingUp,
          title: "Tendencias de Ingresos",
          query: "Muéstrame las tendencias de ingresos de los últimos 12 meses",
        },
        {
          icon: BarChart3,
          title: "Productos Principales",
          query: "¿Cuáles son mis 5 productos más vendidos por ventas?",
        },
        {
          icon: PieChart,
          title: "Segmentos de Clientes",
          query: "Desglosa los clientes por segmento y muestra la contribución de ingresos",
        },
        {
          icon: Users,
          title: "Análisis de Crecimiento",
          query: "Analiza la tasa de crecimiento de clientes y las métricas de retención",
        },
      ],
      French: [
        {
          icon: TrendingUp,
          title: "Tendances des Revenus",
          query: "Montre-moi les tendances des revenus des 12 derniers mois",
        },
        {
          icon: BarChart3,
          title: "Meilleurs Produits",
          query: "Quels sont mes 5 meilleurs produits par ventes ?",
        },
        {
          icon: PieChart,
          title: "Segments de Clients",
          query: "Décomposez les clients par segment et montrez la contribution aux revenus",
        },
        {
          icon: Users,
          title: "Analyse de Croissance",
          query: "Analysez le taux de croissance des clients et les métriques de rétention",
        },
      ],
      German: [
        {
          icon: TrendingUp,
          title: "Umsatztrends",
          query: "Zeigen Sie mir die Umsatztrends der letzten 12 Monate",
        },
        {
          icon: BarChart3,
          title: "Top-Produkte",
          query: "Was sind meine 5 umsatzstärksten Produkte?",
        },
        {
          icon: PieChart,
          title: "Kundensegmente",
          query: "Teilen Sie die Kunden nach Segmenten auf und zeigen Sie den Umsatzanteil",
        },
        {
          icon: Users,
          title: "Wachstumsanalyse",
          query: "Analysieren Sie die Kundenwachstumsrate und die Bindungsmetriken",
        },
      ],
      Chinese: [
        {
          icon: TrendingUp,
          title: "收入趋势",
          query: "显示过去12个月的收入趋势",
        },
        {
          icon: BarChart3,
          title: "畅销产品",
          query: "我销售额排名前五的产品是什么？",
        },
        {
          icon: PieChart,
          title: "客户细分",
          query: "按细分显示客户并展示收入贡献",
        },
        { icon: Users, title: "增长分析", query: "分析客户增长率和留存指标" },
      ],
      Japanese: [
        {
          icon: TrendingUp,
          title: "収益トレンド",
          query: "過去12か月の収益トレンドを表示してください",
        },
        {
          icon: BarChart3,
          title: "トップ商品",
          query: "売上で上位5つの製品は何ですか？",
        },
        {
          icon: PieChart,
          title: "顧客セグメント",
          query: "顧客をセグメントごとに分解し、収益への貢献を示してください",
        },
        {
          icon: Users,
          title: "成長分析",
          query: "顧客の成長率とリテンション指標を分析してください",
        },
      ],
      Portuguese: [
        {
          icon: TrendingUp,
          title: "Tendências de Receita",
          query: "Mostre-me as tendências de receita dos últimos 12 meses",
        },
        {
          icon: BarChart3,
          title: "Produtos Principais",
          query: "Quais são meus 5 principais produtos em vendas?",
        },
        {
          icon: PieChart,
          title: "Segmentos de Clientes",
          query: "Divida os clientes por segmento e mostre a contribuição da receita",
        },
        {
          icon: Users,
          title: "Análise de Crescimento",
          query: "Analise a taxa de crescimento de clientes e as métricas de retenção",
        },
      ],
      Hindi: [
        {
          icon: TrendingUp,
          title: "राजस्व प्रवृत्तियाँ",
          query: "पिछले 12 महीनों की राजस्व प्रवृत्तियाँ दिखाएँ",
        },
        {
          icon: BarChart3,
          title: "शीर्ष उत्पाद",
          query: "मेरे शीर्ष 5 उत्पाद कौन से हैं जो बिक्री में सबसे आगे हैं?",
        },
        {
          icon: PieChart,
          title: "ग्राहक खंड",
          query: "ग्राहकों को खंड के अनुसार विभाजित करें और राजस्व योगदान दिखाएँ",
        },
        {
          icon: Users,
          title: "वृद्धि विश्लेषण",
          query: "ग्राहक वृद्धि दर और प्रतिधारण मीट्रिक का विश्लेषण करें",
        },
      ],
    };
    if (suggestedQuestions.length > 0) {
      return (
        <div className="grid grid-cols-2 gap-4">
          {suggestedQuestions.slice(0, 4).map((question, idx) => (
            <button
              key={idx}
              onClick={() => onSelect(question)}
              className="p-4 rounded-lg border border-border bg-card hover:bg-accent transition-colors text-left group"
            >
              <TrendingUp className="w-6 h-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
              <p className="font-medium text-sm text-foreground">Suggested Query</p>
              <p className="text-xs text-muted-foreground mt-1">{question}</p>
            </button>
          ))}
        </div>
      );
    }

    // Fallback to placeholder suggestions
    const suggestions = suggestionsByLanguage[language] || suggestionsByLanguage["English"];

    return (
      <div className="grid grid-cols-2 gap-4">
        {suggestions.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={idx}
              onClick={() => onSelect(item.query)}
              className="p-4 rounded-lg border border-border bg-card hover:bg-accent transition-colors text-left group"
            >
              <Icon className="w-6 h-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
              <p className="font-medium text-sm text-foreground">{item.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.query}</p>
            </button>
          );
        })}
      </div>
    );
  }
}
