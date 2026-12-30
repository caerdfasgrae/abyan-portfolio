import type { Dictionary } from "./types";

export const ja: Dictionary = {
  meta: {
    siteTitle: "アビヤン・ナンダナ・ザカリー | 情報工学科学生・ジュニア開発者",
    siteDescription:
      "アビヤン・ナンダナ・ザカリーのポートフォリオ。実際に作りながら学ぶスタイルで、CelenganKita、OSSのArisu Automation（MCP・YAML自動化）、PT SoftemでのJava 21 / Spring Bootインターン、PeDaS 2026全国第1位を紹介。",
    resumeTitle: "経歴書（A4） | アビヤン・ナンダナ・ザカリー",
    resumeDescription:
      "A4印刷対応の経歴書。PT Softem Mitra Indonesia（Java 21 / Spring Boot）、PeDaS 2026全国第1位、CelenganKita、Arisu Automation、Changhong AR、UNSADAを掲載。",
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
    railTagline: "IT学生・ジュニア開発者 · Web / Java / Python",
  },
  hero: {
    locationLine: "ジャカルタ · 情報工学科学生・ジュニア開発者",
    headline:
      "まずは自分で使うアプリや小さなツールを作って動かしながら学んでいます。",
    subheadline:
      "ダルマ・プルサダ大学情報工学科在学中（GPA 3.83）。PT Softem Mitra IndonesiaでJava 21・Spring Bootのインターンをしています。全国大会 PeDaS 2026 第1位。",
    primaryCta: "プロジェクトを見る",
    secondaryCta: "経歴書 (A4)",
    sceneCaption:
      "朝の茶畑とやわらかな陽光・霧の風景",
  },
  work: {
    sectionTitle: "作って実際に使っているもの",
    sectionSubtitle:
      "普段から動かしている2つのプロジェクトと、AR・Javaバックエンド・スマートウォッチ試作です。",
    readStory: "詳細と流れを見る",
    viewRepo: "GitHubを見る",
    privateDemoCta: "非公開アプリ · デモを相談",
    archiveTitle: "AR・バックエンド・ウェアラブル制作",
    archiveSubtitle:
      "店頭研修向けARアプリ（Unity + ARCore）、Spring Bootバックエンド、別実験のスマートウォッチ試作です。",
    archiveItems: [
      {
        id: "changhong-ar",
        indexNumber: "03",
        year: "2026",
        category: "AR · 製品トレーニング",
        title: "Changhong AR Virtual Showcase",
        summary:
          "製品デモと店頭スタッフ研修向けに作ったAndroid向けマーカーレスARアプリ。実空間の床・テーブル・壁にテレビ・エアコン・冷蔵庫の3Dモデルを直接置いて確認できます。",
        stack: ["Unity", "AR Foundation", "ARCore", "Blender"],
        badge: "実機スクリーンショット",
        pipelineLabel: "しくみ",
        architectureFlow: [
          "Unity · AR Foundation",
          "ARCore 平面検出（マーカー不要）",
          "Blender 3Dモデル · 配置ルール",
        ],
        architectureNote:
          "印刷マーカーなしでARCoreが平面を検出します。TV・ACは机や壁に置けて、冷蔵庫は床や机の水平面のみに固定でき、回転・拡縮・仕様確認が可能です。",
        actionHref: "#exp-changhong",
        actionLabel: "Changhongでの経歴を見る",
        imageSrc: "/archive/changhong-ar-showcase.webp",
        imageAlt:
          "テーブル上に3Dテレビを配置し、TV・AC・冷蔵庫を切り替えられるChanghong AR Virtual Showcaseの画面",
      },
      {
        id: "springboot-rbac",
        indexNumber: "04",
        year: "2026",
        category: "Java · バックエンド練習",
        title: "Spring Boot Student Management API",
        summary:
          "Spring Securityログイン（JWT + Google OAuth2）、管理者/学生の権限チェック、データを消さずに残す論理削除、CSV/Excel入出力、20件以上の単体・WebMvcテストを備えたJavaバックエンドです。",
        stack: ["Java", "Spring Boot", "Spring Security", "JWT & OAuth2", "JPA / MySQL"],
        badge: "操作デモ付き",
        pipelineLabel: "処理の流れ",
        architectureFlow: [
          "REST & MVC API",
          "Spring Security · 権限確認 · JWT",
          "論理削除 · 作成更新日時 · 20+テスト",
        ],
        architectureNote:
          "JWTのロールで管理者と学生の操作範囲を分け、MySQLの行を消さずに論理削除で履歴を保護。作成日時・更新日時も自動で記録します。",
        actionHref: "#exp-softem",
        actionLabel: "Javaバックエンド経歴を見る",
      },
      {
        id: "arisu-watch",
        indexNumber: "05",
        year: "2026",
        category: "ウェアラブル · 試作",
        title: "Arisu Watch (Amazfit Bip Max)",
        summary:
          "デスクトップ自動化ツールとは別に進めているウェアラブル実験です。Amazfit Bip Max実機で動く自作Arisu文字盤に加え、BLE音声応答・通知UIのコンセプト画面をまとめています。",
        stack: ["Zepp OS", "Amazfit Bip Max", "BLE Side Service", "Gemini TTS (WIP)"],
        badge: "プロトタイプ · 試作",
        pipelineLabel: "接続の流れ",
        architectureFlow: [
          "Amazfit Bip Max 文字盤",
          "BLE Side Service（スマホ中継）",
          "Gemini TTS・音声UI案（試作）",
        ],
        architectureNote:
          "文字盤は実機のAmazfit Bip Maxで動作しています（実機写真参照）。音声UIと通知UIはBLE音声転送を改修中のため、目標とする操作感をコンセプトUIとして表現しています。",
        actionHref: "/desk?focus=DESK_WATCH_AMAZFIT",
        actionLabel: "3Dウォッチを見る",
      },
    ],
  },
  honors: {
    sectionTitle: "受賞歴・OSS・技術スタック",
    pedasHeadline: "全国第1位、Pesta Data Nasional (PeDaS) 2026",
    pedasSubtitle: "ジャカルタ特別州第1位も同時受賞 · APTIKOM Fest 2026 × PANDI",
    pedasDetail:
      "インドネシアの.idドメイン管理団体PANDIと開催されたデータサイエンス大会で全国第1位を獲得しました。Python・TF-IDF・LinearSVC・LightGBMを使い、学習データが検証に混ざらないようfoldごとに分けてドメイン脅威を分類しました。",
    pedasRepoLabel: "GitHubでPEDAS-2026を見る",
    openSourceTitle: "公開オープンソースツール",
    openSourceItems: [
      {
        name: "arisu-computer-use",
        url: "https://github.com/caerdfasgrae/arisu-computer-use",
        summary: "WindowsのUIツリー読取・Chrome CDP操作・課金ゼロのWeb/YouTube抽出を行うローカルMCPプラグイン。",
        tag: "Python · MCP",
      },
      {
        name: "arisu-flow",
        url: "https://github.com/caerdfasgrae/arisu-flow",
        summary: "MCPツールをYAMLでつなげて実行し、Telegram/メール通知とローカルWeb StudioUIを備えた自動化ツール。",
        tag: "Python · YAML",
      },
      {
        name: "gdrive-onedrive-switch",
        url: "https://github.com/caerdfasgrae/gdrive-onedrive-switch",
        summary: "編集中のOffice自動保存を守りながら、WindowsのOneDriveフォルダをGoogle Driveへ安全に移行するPowerShellスクリプト。",
        tag: "PowerShell · Windows",
      },
    ],
    certificationsTitle: "資格・語学",
    skillsTitle: "使っている技術・学習中のもの",
    items: [
      {
        id: "pedas-nat",
        title: "全国第1位、Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 × PANDI",
        year: "2026",
        kind: "award",
      },
      {
        id: "pedas-dki",
        title: "ジャカルタ特別州第1位、Pesta Data Nasional (PeDaS) 2026",
        issuer: "APTIKOM Fest 2026 × PANDI",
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
        title: "日本語能力試験（JLPT）N5（N4に向けて勉強中 · 日本インターン6か月）",
        issuer: "国際交流基金",
        year: "2024",
        kind: "certification",
      },
    ],
    skillGroups: [
      {
        category: "バックエンド・Java（日常利用）",
        items: ["Java 21", "Spring Boot", "Apache POI", "PostgreSQL / Supabase", "MySQL", "Apache SVN"],
      },
      {
        category: "Web・モバイル（日常利用）",
        items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Capacitor Android", "Figma"],
      },
      {
        category: "データ・自動化",
        items: ["Python", "LightGBM・LinearSVC", "Scikit-Learn", "FastMCP・CDP", "OCR (Gemini + Tesseract)"],
      },
      {
        category: "学習中・試作 (WIP)",
        items: ["Zepp OS (Amazfit WIP)", "Three.js / WebGL", "Unity + ARCore", "Blender 3D", "JLPT N5 → N4"],
      },
    ],
  },
  caseStudy: {
    backToWork: "トップへ戻る",
    storyHeading: "作ったきっかけ",
    capabilitiesHeading: "今動いている機能",
    architectureHeading: "構成と流れ",
    activeNodeLabel: "選択中の要素",
    mechanismLabel: "仕組み",
    tradeoffLabel: "学んだこと",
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
        location: "ジャカルタ（日系チーム開発）",
        highlights: [
          "Java 21・Spring Boot・Apache POIを使い、バックエンド機能と動的Excel帳票出力（Chohyou）の開発補助を担当。",
          "単体テストの実施と、チームのQAチェックリストに沿った帳票レイアウト確認を実施。",
          "Apache Subversion（SVN）でのコード同期・競合解消と、報連相を意識したコミット前確認メモを実践。",
          "レビュー時の定型ルール確認を少し速くするための補助スクリプトを作成。",
        ],
        tags: ["Java 21", "Spring Boot", "Apache POI", "SVN", "QA"],
      },
      {
        id: "changhong",
        period: "2026年5月 – 2026年7月",
        role: "アシスタント・トレーニング・スーパーバイザー",
        organization: "PT Changhong Meiling Electric Indonesia",
        location: "ジャカルタ、インドネシア",
        highlights: [
          "テレビ・エアコン・冷蔵庫・洗濯機の仕様調査や競合比較を整理し、店頭スタッフやマーケティング向けの分かりやすい研修資料を作成。",
          "Unity・AR Foundation・ARCore・Blenderを用いて、家電製品の3Dモデルを表示するマーカーレスARバーチャルショーケースを企画・試作。",
        ],
        tags: ["Unity", "AR Foundation", "ARCore", "Blender", "製品調査"],
      },
      {
        id: "ninomiya",
        period: "2025年9月 – 2026年3月",
        role: "製造インターン",
        organization: "二宮製作所（Ninomiya Manufacturing Co., Ltd.）",
        location: "日本・埼玉県秩父市",
        highlights: [
          "埼玉県秩父市の板金製造現場にて、ピッキング・バリ取り（baritori）・出荷準備・出荷書類（shukka）などの日常業務を担当。",
          "iPadの生産記録を確認して滞留ポイントをガントチャートに整理し、改善活動（カイゼン）やお弁当（Obentou）注文システムの改善にも参加。",
          "ピッキング部門向けに作業手順書（SOP）と分かりやすい図解ガイドを整備しながら、日本職場での規律や日報習慣を学びました（JLPT N5）。",
        ],
        tags: ["埼玉県秩父市", "カイゼン・工程表", "Obentouツール", "SOP"],
      },
      {
        id: "solu",
        period: "2022年6月 – 2023年3月",
        role: "UIデザイナー",
        organization: "Solu Filantropi Teknologi",
        location: "ジャカルタ、インドネシア",
        highlights: [
          "Web画面と再利用できるFigmaコンポーネントを作成し、画面全体の見た目を統一。",
          "開発メンバーと連携してデザインを受け渡し、UnityとOculus Quest 2を使ったVR試作テストにも参加。",
        ],
        tags: ["Figma", "UIコンポーネント", "UI/UX", "Unity VR"],
      },
    ],
  },
  footer: {
    headline: "ご連絡・ご相談はこちら",
    subtext:
      "ジュニア開発職・インターン、共同制作、技術のお話などお気軽にご連絡ください。",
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
      "ダルマ・プルサダ大学情報工学科在学中（GPA 3.83/4.00）、Pesta Data Nasional（PeDaS）2026 全国第1位。PT Softem Mitra IndonesiaでJava 21・Spring Bootのインターンをしながら、CelenganKitaやArisu Automation（OSSのMCP・YAML自動化：arisu-computer-use・arisu-flow）を作っています。日本での6か月インターン経験もあります（JLPT N5）。",
    experienceHeading: "実務・インターン経験",
    projectsHeading: "主な開発プロジェクト",
    educationHeading: "学歴",
    credentialsHeading: "受賞歴・資格",
    skillsHeading: "技術・語学",
  },
};
