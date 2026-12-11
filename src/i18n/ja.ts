import type { Dictionary } from "./types";

export const ja: Dictionary = {
  meta: {
    siteTitle: "アビヤン・ナンダナ・ザカリー — ソフトウェアエンジニア",
    siteDescription:
      "CelenganKitaやArisu AIを個人開発し、PeDaS 2026全国第1位を受賞。埼玉県での6か月間の現地インターンと日系企業でのJava/Spring Boot開発経験を持つエンジニアのポートフォリオ。",
    resumeTitle: "経歴書（A4）— アビヤン・ナンダナ・ザカリー",
    resumeDescription:
      "A4印刷対応のエンジニア経歴書。PT Softem Mitra Indonesia、埼玉県秩父市でのインターン、PeDaS 2026全国第1位、CelenganKita、Arisu AIを掲載。",
  },
  nav: {
    skipToContent: "本文へスキップ",
    intro: "はじめに",
    systems: "開発システム",
    honors: "受賞・技術",
    experience: "経歴",
    resume: "経歴書（A4）",
    switchThemeToDark: "夜松テーマへ切替",
    switchThemeToLight: "朝霧テーマへ切替",
    openMenu: "メニューを開く",
    closeMenu: "メニューを閉じる",
    railTagline: "ソフトウェアエンジニア · ジャカルタ＆埼玉での実務経験",
    railMeta: "UNSADA · Softem · 日本経験",
  },
  hero: {
    locationLine: "ジャカルタ拠点 · 埼玉県秩父市での6か月間の現地インターン経験",
    headline:
      "日々の暮らしに馴染むアプリと、手元からデスクトップまで寄り添う個人AIを設計・実装。",
    subheadline:
      "ダルマ・プルサダ大学情報工学科在籍、PT Softem Mitra Indonesiaにてソフトウェアエンジニア・インターンとして勤務。全国データサイエンス大会 PeDaS 2026 全国第1位。日本企業基準の品質意識と、温かみのあるプロダクト設計を大切にしています。",
    primaryCta: "CelenganKitaとArisu AIを見る",
    secondaryCta: "A4経歴書を開く",
    sceneCaption: "抹茶と雨 — Three.js インタラクティブ水紋",
    sceneHint: "カーソルで水面に波紋が広がります",
    sceneReducedLabel: "静かな雨 — 静止モノグラフ表示",
  },
  work: {
    sectionTitle: "日常で使い続けている2つのシステム",
    sectionSubtitle:
      "見栄えだけのデモではなく、現在も自分の生活の中で育て続けている2つのエコシステムを掲載しています。",
    readStory: "背景と設計を見る",
    inDevelopmentBadge: "スマートウォッチ版：開発中",
    viewRepo: "GitHubリポジトリ",
  },
  honors: {
    sectionTitle: "受賞歴と技術領域",
    pedasHeadline: "全国第1位 — Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "ジャカルタ特別州第1位も同時受賞 · APTIKOM Fest 2026 x PANDI",
    pedasDetail:
      "インドネシアの.idドメイン管理団体PANDIと連携した全国大会にて、リークのない厳格な交差検証と説明可能な特徴設計により不正ドメイン検知モデルを構築し、全国第1位を獲得しました。",
    certificationsTitle: "資格・語学",
    skillsTitle: "主な技術スタック",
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
        title: "日本語能力試験（JLPT）N5取得（N4・N3に向け継続学習中）",
        issuer: "国際交流基金",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "バックエンド・業務基盤",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase", "MySQL", "Apache SVN"],
      },
      {
        category: "Web・モバイル・3D",
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Three.js / VRM", "Zepp OS"],
      },
      {
        category: "データ・AI自動化",
        items: ["Python", "LightGBM・CatBoost", "Scikit-Learn", "マルチモーダルOCR", "MCPツール", "Figma"],
      },
    ],
  },
  caseStudy: {
    backToWork: "トップへ戻る",
    storyHeading: "制作の背景",
    capabilitiesHeading: "主な機能と役割",
    architectureHeading: "システム構成の仕組み",
    activeNodeLabel: "選択中の要素",
    mechanismLabel: "仕組み",
    tradeoffLabel: "設計メモ",
    selectNodeHint: "各要素をクリックすると役割と設計判断を確認できます",
    sourceCodeLabel: "GitHubでソースを見る",
    wipCalloutTitle: "現在の開発状況（スマートウォッチ版）",
    nextProjectLabel: "もう一つのシステムを見る",
  },
  experience: {
    sectionTitle: "職歴・学歴",
    educationTitle: "学歴",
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
          "Java 21・Spring Boot・Apache POIを用い、自治体向け業務システムのバックエンドおよび動的Excel帳票出力（Chohyou）を実装。",
          "帳票レイアウト仕様確認と単体テストを徹底し、日系企業基準のチェックリストに準拠。",
          "Apache Subversion（SVN）による複数人開発の競合解消と、報連相に基づくコミット前検証レポートを作成。",
          "QAレビューや規約確認を効率化する社内自動化スクリプトを開発。",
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
          "埼玉県秩父市にて6か月間の現地インターンを完遂し、日本語のみの製造現場で日々の生産・物流業務を支援。",
          "現場iPadに蓄積された作業ログを分析し、工程ボトルネックの原因特定と改善を実施。",
          "ピッキング部門向けの標準作業手順書（SOP）と視覚的ガイドを整備。",
        ],
        tags: ["日本現地勤務", "ログ分析", "SOP標準化", "日本語業務"],
      },
      {
        id: "shollu",
        period: "2022年5月 – 2023年3月",
        role: "UI/UXデザイン・インターン",
        organization: "Shollu Phillein Technology",
        location: "インドネシア",
        highlights: [
          "Webアプリ向けのFigmaデザインシステムおよび再利用可能なUIコンポーネントを設計。",
          "開発チームと協働し、UnityとOculus Quest 2を用いたVR試作にも取り組む。",
        ],
        tags: ["Figma", "デザインシステム", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "丁寧なものづくりをご一緒できれば嬉しいです。",
    subtext:
      "新卒採用・インターンシップ・日系ブリッジ領域でのご相談は、メールまたはLinkedInよりお気軽にご連絡ください。",
    emailCta: "abyannz2003@gmail.com",
    resumeCta: "A4経歴書を開く",
    privacyNote: "公開用サイトのため、個人電話番号および顧客機密情報は非掲載としています。",
  },
  resume: {
    backHome: "ポートフォリオへ戻る",
    printButton: "印刷 / PDF保存（A4）",
    privacyBanner:
      "公開用A4版：個人電話番号は非掲載です。ご連絡はメールまたはLinkedInよりお願いいたします。",
    summaryHeading: "職務要約",
    summaryBody:
      "ダルマ・プルサダ大学情報工学科在籍（GPA 3.83/4.00）、Pesta Data Nasional（PeDaS）2026 全国第1位。PT Softem Mitra IndonesiaでのJava 21・Spring Boot業務帳票開発と、CelenganKita・Arisu AIの個人開発を通じて幅広い実装力を培い、埼玉県秩父市での6か月間の現地インターンにより日本語現場での報連相を実践しています。",
    experienceHeading: "実務・インターン経験",
    projectsHeading: "主な開発システム",
    educationHeading: "学歴",
    credentialsHeading: "受賞歴・資格",
    skillsHeading: "技術・語学",
  },
};
