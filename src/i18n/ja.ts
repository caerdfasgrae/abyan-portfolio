import type { Dictionary } from "./types";

export const ja: Dictionary = {
  meta: {
    siteTitle: "アビヤン・ナンダナ・ザカリー | ソフトウェアエンジニア",
    siteDescription:
      "アビヤン・ナンダナ・ザカリーのポートフォリオ。PT Softem Mitra IndonesiaでのJava 21 / Spring Boot開発、CelenganKita、OSSのArisu AI（MCP・YAML自動化）、PeDaS 2026全国第1位を紹介。",
    resumeTitle: "経歴書（A4） | アビヤン・ナンダナ・ザカリー",
    resumeDescription:
      "A4印刷対応の経歴書。PT Softem Mitra Indonesia（Java 21 / Spring Boot）、PeDaS 2026全国第1位、CelenganKita、Arisu AIを掲載。",
  },
  nav: {
    skipToContent: "本文へスキップ",
    intro: "プロフィール",
    systems: "開発したもの",
    honors: "受賞・OSS",
    experience: "経歴",
    resume: "経歴書（A4）",
    switchThemeToDark: "ダークモードに切替",
    switchThemeToLight: "ライトモードに切替",
    openMenu: "メニューを開く",
    closeMenu: "メニューを閉じる",
    railTagline: "ソフトウェアエンジニア · Full-Stack & MCP",
  },
  hero: {
    locationLine: "ジャカルタ拠点 · ソフトウェアエンジニア",
    headline:
      "毎日使うアプリと、オープンソースのMCP・自動化ツールを作っています。",
    subheadline:
      "ダルマ・プルサダ大学情報工学科在学中。PT Softem Mitra IndonesiaでJava 21・Spring Boot業務システムのエンジニア・インターンを担当しています。全国大会 PeDaS 2026 第1位。",
    primaryCta: "CelenganKitaとArisu AIを見る",
    secondaryCta: "A4経歴書を開く",
    sceneCaption:
      "朝の抹茶茶畑とやわらかな陽光・霧の風景",
  },
  work: {
    sectionTitle: "普段から自分で使っている2つの開発",
    sectionSubtitle:
      "自分の生活の中で実際に動かしながら、少しずつ改良を続けている2つのプロジェクトです。",
    readStory: "詳細と構成を見る",
    viewRepo: "GitHubを見る",
    privateDemoCta: "非公開アプリ · デモを相談",
    archiveTitle: "これまでの主な開発アーカイブ",
    archiveSubtitle:
      "AR製品研修プロトタイプとSpring Bootバックエンド開発の記録です。",
    archiveItems: [
      {
        id: "changhong-ar",
        indexNumber: "03",
        year: "2026",
        category: "AR · 製品トレーニング",
        title: "Changhong AR Virtual Showcase",
        summary:
          "店頭スタッフ研修向けに制作したモバイルAR製品ショーケース。実空間のテーブル上にテレビ・エアコン・冷蔵庫の3Dモデルを配置して確認できます。",
        stack: ["Unity", "AR Foundation", "Blender", "Vuforia"],
        badge: "実機スクリーンショット",
        pipelineLabel: "ARパイプライン",
        architectureFlow: [
          "Unity · AR Foundation",
          "Vuforia平面アンカー · 実寸固定",
          "軽量Blender 3Dカタログ",
        ],
        architectureNote:
          "Blenderメッシュの軽量化とテクスチャ圧縮により、中価格帯の店頭デモ端末でも実寸大のTV・AC・冷蔵庫を発熱を抑えつつ滑らかに表示できます。",
        actionHref: "#experience",
        actionLabel: "Changhongでの経歴を見る",
        imageSrc: "/archive/changhong-ar-showcase.webp",
        imageAlt:
          "テーブル上に3Dテレビを配置し、TV・AC・冷蔵庫を切り替えられるChanghong AR Virtual Showcaseの画面",
      },
      {
        id: "springboot-rbac",
        indexNumber: "04",
        year: "2026",
        category: "Java · バックエンド設計",
        title: "Spring Boot Student Management API",
        summary:
          "Spring Security・RBAC・JWT/Google OAuth2認証・JPA監査ログ・論理削除・CSV/Excel入出力および20件以上の単体・WebMvcテストを備えた学生管理システム。",
        stack: ["Java", "Spring Boot", "Spring Security", "JWT & OAuth2", "JPA / MySQL"],
        badge: "アーキテクチャ概要",
        pipelineLabel: "処理パイプライン",
        architectureFlow: [
          "REST & MVC API",
          "Spring Security · RBAC · JWT",
          "JPA監査 · 論理削除 · 20+ テスト",
        ],
        architectureNote:
          "ステートレスなJWTフィルタチェーンで管理者・学生権限を明確に分離し、論理削除とJPA監査タイムスタンプで履歴整合性を維持しています。",
        actionHref: "#experience",
        actionLabel: "Javaバックエンド経歴を見る",
      },
    ],
  },
  honors: {
    sectionTitle: "受賞歴・OSS・技術スタック",
    pedasHeadline: "全国第1位、Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "ジャカルタ特別州第1位も同時受賞 · APTIKOM Fest 2026 x PANDI",
    pedasDetail:
      "インドネシアの.idドメイン管理団体PANDIと連携したデータサイエンス大会で全国第1位を獲得しました。データリークのない交差検証と、判定理由を説明できる特徴設計を組み合わせて不正ドメインを検知する仕組みを作りました。",
    pedasRepoLabel: "GitHubでPEDAS-2026を見る",
    openSourceTitle: "公開オープンソースツール",
    openSourceItems: [
      {
        name: "arisu-computer-use",
        url: "https://github.com/caerdfasgrae/arisu-computer-use",
        summary: "Windows UIA制御・Chrome CDP高速操作・クレジット不要のArisu Lens v3を備えたMCPプラグイン。",
        tag: "Python · MCP",
        quickStartCmd: "uv sync && uv run arisu-cua-init",
      },
      {
        name: "arisu-flow",
        url: "https://github.com/caerdfasgrae/arisu-flow",
        summary: "汎用mcp.callブリッジとWeb Studio UIを備えた、クラウド課金不要のYAML+MCP自動化エンジン。",
        tag: "Python · YAML",
        quickStartCmd: "uv sync --all-packages && uv run --package arisu-flow arisu-flow ui",
      },
      {
        name: "gdrive-onedrive-switch",
        url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch",
        summary: "依存ゼロのWindows OneDrive→Google Driveミラー移行ツール＆Office自動保存ガード。",
        tag: "PowerShell · Win32",
        quickStartCmd: "powershell -File .\\src\\Invoke-DriveSwitch.ps1 -Action Preflight -Json",
      },
    ],
    certificationsTitle: "資格・語学",
    skillsTitle: "主な技術スタック",
    items: [
      {
        id: "pedas-nat",
        title: "全国第1位、Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 x PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "ジャカルタ特別州第1位、Pesta Data Nasional (PeDaS) 2026",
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
        title: "日本語能力試験（JLPT）N5取得（N4・N3に向けて勉強中）",
        issuer: "国際交流基金",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "バックエンド・業務開発",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase", "MySQL", "Apache SVN"],
      },
      {
        category: "Web・モバイル・3D",
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Three.js / WebGL / GSAP", "Zepp OS"],
      },
      {
        category: "データ・AI自動化",
        items: ["Python", "LightGBM・CatBoost", "Scikit-Learn", "マルチモーダルOCR", "FastMCP・CDP", "Figma"],
      },
    ],
  },
  caseStudy: {
    backToWork: "トップへ戻る",
    storyHeading: "作ったきっかけ",
    capabilitiesHeading: "今動いている機能",
    architectureHeading: "構成とつながり",
    activeNodeLabel: "選択中の要素",
    mechanismLabel: "仕組み",
    tradeoffLabel: "設計メモ",
    selectNodeHint: "各要素をクリックすると役割を確認できます",
    sourceCodeLabel: "GitHubでソースを見る",
    wipCalloutTitle: "現在の状況（スマートウォッチ版）",
    nextProjectLabel: "もう一つのプロジェクトを見る",
  },
  experience: {
    sectionTitle: "経歴・学歴",
    educationTitle: "学歴",
    educationSchool: "ダルマ・プルサダ大学（UNSADA）、ジャカルタ",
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
        location: "ジャカルタ（日系開発現場）",
        highlights: [
          "Java 21・Spring Boot・Apache POIを使い、日本自治体向け業務システムのバックエンドと動的Excel帳票出力（Chohyou）を担当。",
          "帳票レイアウト仕様の確認と単体テストを行い、日系企業の品質チェック基準に合わせて修正。",
          "Apache Subversion（SVN）での競合解消や、報連相に沿ったコミット前確認レポートの作成を実施。",
          "QAレビュー時のルール確認を早めるための社内補助スクリプトを作成。",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "報連相"],
      },
      {
        id: "changhong",
        period: "2026年5月 – 2026年7月",
        role: "アシスタント・トレーニング・スーパーバイザー",
        organization: "PT Changhong Meiling Electric Indonesia",
        location: "ジャカルタ、インドネシア",
        highlights: [
          "Unity・AR Foundation・Blender・Vuforiaを用いて家電製品の3D表示を検証するARバーチャルショーケース試作を構築。",
          "技術仕様や競合製品の比較情報を整理し、店頭スタッフやマーケティングチーム向けの分かりやすい解説資料を作成。",
        ],
        tags: ["Unity", "AR Foundation", "Blender", "Vuforia", "製品調査"],
      },
      {
        id: "ninomiya",
        period: "2025年9月 – 2026年3月",
        role: "製造・オペレーション・インターン",
        organization: "二宮製作所（Ninomiya Manufacturing Co., Ltd.）",
        location: "日本・埼玉県秩父市",
        highlights: [
          "日本現地での6か月間のインターンを完遂し、日本語環境で日々の業務・改善に参加。",
          "現場iPadの作業ログ分析によるボトルネック特定に加え、お弁当（Obentou）注文システムなどの社内業務ツール改善にも携わった。",
          "ピッキング部門向けに作業手順書（SOP）と分かりやすい図解資料を整備。",
        ],
        tags: ["日本現地勤務", "ログ分析", "社内ツール", "SOP", "日本語業務"],
      },
      {
        id: "shollu",
        period: "2022年5月 – 2023年3月",
        role: "UI/UXデザイン・インターン",
        organization: "Shollu Phillein Technology",
        location: "インドネシア",
        highlights: [
          "Webアプリ画面と再利用できるFigmaコンポーネントを整備し、画面ごとの見た目を統一。",
          "開発チームと連携しながら、UnityとOculus Quest 2を使ったVR試作にも参加。",
        ],
        tags: ["Figma", "デザインシステム", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "ご連絡・ご相談はこちら",
    subtext:
      "ソフトウェア開発の採用・インターン、日本とインドネシアを繋ぐ仕事、技術的なご相談などお気軽にご連絡ください。",
    emailCta: "abyannz2003@gmail.com",
    resumeCta: "A4経歴書を開く",
    privacyNote: "公開サイトのため、個人電話番号と顧客の機密情報は掲載していません。",
  },
  resume: {
    backHome: "ポートフォリオへ戻る",
    printButton: "印刷 / PDF保存（A4）",
    privacyBanner:
      "公開用A4版：個人電話番号は非掲載です。ご連絡はメールまたはLinkedInからお願いします。",
    photoAlt: "アビヤン・ナンダナ・ザカリーの顔写真",
    summaryHeading: "プロフィール",
    summaryBody:
      "ダルマ・プルサダ大学情報工学科に在籍（GPA 3.83/4.00）、Pesta Data Nasional（PeDaS）2026 全国第1位。PT Softem Mitra IndonesiaでJava 21・Spring Bootによる業務帳票開発に携わる傍ら、CelenganKitaやOSSのMCP・自動化ツール（arisu-computer-use・arisu-flow）を制作。日本での現地インターン経験も備えています。",
    experienceHeading: "実務・インターン経験",
    projectsHeading: "主な開発プロジェクト",
    educationHeading: "学歴",
    credentialsHeading: "受賞歴・資格",
    skillsHeading: "技術・語学",
  },
};
