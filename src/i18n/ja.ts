import type { Dictionary } from "./types";

export const ja: Dictionary = {
  meta: {
    siteTitle: "アビヤン・ナンダナ・ザカリー — ソフトウェアエンジニア・応用ML",
    siteDescription:
      "Java/Spring Boot業務システム開発、Next.js/TypeScriptフルスタック開発、応用機械学習の実績を一次データに基づきまとめたエンジニアポートフォリオ。",
    resumeTitle: "職務経歴書・履歴概要 — アビヤン・ナンダナ・ザカリー",
    resumeDescription:
      "A4印刷対応のエンジニア経歴書。日本での実務経験、業務系Java開発、機械学習全国大会優勝実績を掲載。",
  },
  nav: {
    skipToContent: "本文へスキップ",
    work: "開発実績",
    architecture: "設計図",
    experience: "経歴",
    credentials: "受賞・資格",
    resume: "経歴書",
    switchThemeToDark: "ダークモードへ切替",
    switchThemeToLight: "ライトモードへ切替",
    openMenu: "メニューを開く",
    closeMenu: "メニューを閉じる",
  },
  hero: {
    eyebrow: "インドネシア・ジャカルタ拠点 · 日本企業基準の品質と報連相",
    headline:
      "堅牢なバックエンド基盤、モバイル最適化プロダクト、説明可能なMLパイプラインを設計・実装。",
    subheadline:
      "ダルマ・プルサダ大学情報工学科在籍（GPA 3.83/4.00）。PT Softem Mitra IndonesiaにてJava 21・Spring Bootによる帳票出力や品質検証に携わる一方、埼玉県秩父市での6か月間の現地インターン経験と報連相の習慣を活かし、Next.js/Supabaseアプリおよび全国大会優勝MLモデルを開発しています。",
    primaryCta: "開発実績を見る",
    secondaryCta: "A4経歴書を開く",
    availabilityLabel: "専門領域",
    availabilityValue:
      "フルスタック開発 · 業務系バックエンド（Java/Spring） · 応用機械学習",
    proofItems: [
      {
        label: "PeDaS 2026 全国大会",
        value: "全国1位",
        detail: "APTIKOM Fest x PANDI（.id不正ドメイン検知）",
      },
      {
        label: "学業成績",
        value: "3.83 / 4.00",
        detail: "ダルマ・プルサダ大学 情報工学科",
      },
      {
        label: "日本現地インターン",
        value: "6か月間",
        detail: "埼玉県秩父市 · 日本語現場・報連相",
      },
      {
        label: "自動テスト検証済",
        value: "85 / 85",
        detail: "CelenganKita 自動テスト全件通過",
      },
    ],
  },
  work: {
    sectionLabel: "01 / 主な開発実績",
    sectionTitle: "実運用の制約に向き合い、検証済み数値で裏付けたシステム。",
    sectionSubtitle:
      "掲載している数値はすべてGitリポジトリ履歴、大会公式記録、および自動テスト結果から直接抽出しています。",
    filters: {
      all: "すべて",
      fullstack: "フルスタック・モバイル",
      ai: "応用ML",
      tooling: "開発支援ツール",
    },
    inspectCaseStudy: "設計と検証データを見る",
    commitsLabel: "件の検証済コミット",
    verifiedLabel: "一次データ検証済",
    emptyFilter: "該当するプロジェクトはまだありません。",
  },
  explorer: {
    sectionLabel: "02 / インタラクティブ設計ラボ",
    sectionTitle: "障害耐性・プライバシー・応答速度をどう設計したかを確認できます。",
    sectionSubtitle:
      "プロジェクトを切り替えて図内のノードをクリックすると、採用した技術機構とトレードオフの詳細が表示されます。",
    selectNodeHint: "図内のノードを選択して設計詳細を表示",
    activeNodeLabel: "選択中のコンポーネント",
    mechanismLabel: "技術メカニズム",
    tradeoffLabel: "トレードオフと保護機構",
    openFullCaseStudy: "ケーススタディ全文を見る",
  },
  caseStudy: {
    backToWork: "開発実績一覧へ戻る",
    contextHeading: "背景と運用課題",
    constraintsHeading: "技術的制約と不変条件",
    architectureHeading: "インタラクティブ・システム構成図",
    benchmarksHeading: "定量評価と検証結果",
    verifiedProofHeading: "リポジトリおよび検証エビデンス",
    sourceCodeLabel: "GitHubリポジトリを見る",
    internalNoteLabel: "秘密保持（NDA）準拠のため一般化して記載",
    nextProjectLabel: "次のケーススタディ",
  },
  experience: {
    sectionLabel: "03 / 職歴・学歴",
    sectionTitle: "日系エンタープライズ基準と現場改善を横断した実務経験。",
    educationLabel: "学歴",
    educationSchool: "ダルマ・プルサダ大学（UNSADA）— インドネシア・ジャカルタ",
    educationDegree: "情報工学学士課程 · 2027年卒業予定",
    educationMeta: "GPA 3.83 / 4.00",
    educationCoursework:
      "アルゴリズムとデータ構造、オブジェクト指向プログラミング、データベース設計、コンピュータビジョン、Webプログラミング",
    items: [
      {
        id: "softem",
        period: "2026年8月 – 現在",
        role: "ソフトウェアエンジニア・インターン",
        organization: "PT Softem Mitra Indonesia",
        location: "ジャカルタ（日本企業開発基準）",
        highlights: [
          "Java 21・Spring Boot・Apache POIを用い、自治体向け業務システムのバックエンド処理および動的Excel帳票出力機能を実装。",
          "帳票レイアウト仕様監査と単体テストを徹底し、日本企業基準のゼロ欠陥チェックリストに準拠。",
          "Subversion（SVN）による複数人開発の同期・競合解消を担当し、報連相に基づくコミット前検証レポートを作成。",
          "QAレビューやコード規約チェックを効率化する内部検証自動化スクリプトを開発。",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "報連相"],
      },
      {
        id: "ninomiya",
        period: "2025年9月 – 2026年3月",
        role: "製造・オペレーション・インターン",
        organization: "二宮製作所（Ninomiya Manufacturing Co., Ltd.）",
        location: "日本・埼玉県秩父市",
        highlights: [
          "埼玉県秩父市にて6か月間の現地インターンシップを完遂し、日本語のみの製造現場で日々の生産・物流業務を支援。",
          "現場iPadに蓄積された作業履歴ログを分析し、工程ボトルネックの原因特定と改善提案を実施。",
          "ピッキング部門向けに標準作業手順書（SOP）と視覚的業務ガイドを整備。",
        ],
        tags: ["日本現地勤務", "現場ログ分析", "SOP標準化", "日本語業務"],
      },
      {
        id: "shollu",
        period: "2022年5月 – 2023年3月",
        role: "UI/UXデザイン・インターン",
        organization: "Shollu Phillein Technology",
        location: "インドネシア",
        highlights: [
          "Webアプリケーション向けのFigmaデザインシステムおよび再利用可能なUIコンポーネントを設計。",
          "開発チームと協働してプロダクト納品を進め、UnityとOculus Quest 2を用いたVR試作にも携わる。",
        ],
        tags: ["Figma", "デザインシステム", "UI/UX", "Unity VR"],
      },
    ],
  },
  credentials: {
    sectionLabel: "04 / 受賞歴・資格・技術スタック",
    sectionTitle: "公的資格と、実際の納品・開発コードで運用した技術領域。",
    awardsHeading: "主な受賞歴",
    certificationsHeading: "資格・語学",
    skillsHeading: "実務・開発で運用した技術",
    verifiedBadge: "証明書確認済",
    items: [
      {
        id: "pedas-nat",
        title: "全国第1位 — Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "ジャカルタ特別州第1位 — Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "komdigi-ads",
        title: "Associate Data Scientist + Python（国家プログラム認定）",
        issuer: "インドネシア通信デジタル省（Komdigi DTS）",
        year: "2026",
        kind: "certification",
      },
      {
        id: "komdigi-dss",
        title: "Data Scientist Supervisor・Fundamental of Deep Learning",
        issuer: "インドネシア通信デジタル省（Komdigi DTS）",
        year: "2026",
        kind: "certification",
      },
      {
        id: "cisco-cyberops",
        title: "CyberOps Associate・IT Essentials",
        issuer: "Cisco Networking Academy",
        year: "2026 / 2024",
        kind: "certification",
      },
      {
        id: "jlpt",
        title: "日本語能力試験（JLPT）N5取得（N4・N3取得に向け継続学習中）",
        issuer: "国際交流基金",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "バックエンド・業務基盤",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase RLS", "MySQL", "REST・Webhook"],
      },
      {
        category: "フロントエンド・モバイル",
        items: ["Next.js 15 App Router", "React 19", "TypeScript", "Tailwind CSS v4", "Capacitor Android", "Flutter / Dart"],
      },
      {
        category: "応用ML・評価検証",
        items: ["Python", "LightGBM", "CatBoost", "Scikit-Learn", "マルチモーダルOCR", "説明可能AI（XAI）"],
      },
      {
        category: "開発品質・運用プロセス",
        items: ["Git / GitHub Actions", "Apache Subversion (SVN)", "WCAG 2.2 アクセシビリティ", "自動コントラクトテスト", "Figma", "報連相"],
      },
    ],
  },
  footer: {
    eyebrow: "お問い合わせ",
    headline: "ソフトウェア開発・応用ML・日系ブリッジ領域でのご相談を歓迎しています。",
    subtext:
      "新卒採用・インターンシップ・技術協力のご連絡は、メールまたはLinkedInよりお気軽にご連絡ください。",
    emailCta: "abyannz2003@gmail.com へメール",
    resumeCta: "A4経歴書を開く",
    syncedPrefix: "一次データ最終同期日",
    privacyNote: "公開用ポートフォリオ · 個人電話番号および機密顧客情報は非掲載としています。",
  },
  resume: {
    backHome: "ポートフォリオへ戻る",
    printButton: "印刷 / PDF保存（A4）",
    privacyBanner:
      "公開用A4版：個人電話番号は非掲載です。ご連絡はメールまたはLinkedInにて承ります。",
    summaryHeading: "職務要約",
    summaryBody:
      "ダルマ・プルサダ大学情報工学科在籍（GPA 3.83/4.00）、全国データサイエンス大会 PeDaS 2026 全国第1位。Java 21・Spring Bootによる業務系帳票開発の品質規律と、Next.js/Supabaseを用いたモバイルアプリ開発・応用機械学習を両立。埼玉県での6か月間の現地インターンを通じて培った日本語コミュニケーションと報連相を強みとしています。",
    experienceHeading: "実務・インターン経験",
    projectsHeading: "主な開発プロジェクト",
    educationHeading: "学歴",
    credentialsHeading: "受賞歴・資格",
    skillsHeading: "技術スタック・語学",
  },
};
