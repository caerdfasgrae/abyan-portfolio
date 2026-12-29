import { ImageResponse } from "next/og";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export interface OgCardSpec {
  kicker: string;
  title: string;
  subtitle: string;
  localeBadge: string;
  tags: readonly string[];
  routePath: string;
}

export function renderPortfolioOgCard(spec: OgCardSpec) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0d1816 0%, #132522 55%, #0b1413 100%)",
          color: "#f2efe8",
          padding: "58px 66px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(circle at 86% 18%, rgba(138, 209, 162, 0.22), transparent 44%), radial-gradient(circle at 12% 92%, rgba(255, 184, 107, 0.12), transparent 40%)",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "10px",
                background: "#1c332e",
                border: "1px solid rgba(138, 209, 162, 0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#8ad1a2",
                fontSize: "19px",
                fontWeight: 700,
                letterSpacing: "0.08em",
              }}
            >
              AZ
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "18px", fontWeight: 600, color: "#f2efe8" }}>
                Abyan Nandana Zachary
              </span>
              <span style={{ fontSize: "13px", color: "#9eb5a8", letterSpacing: "0.08em" }}>
                {spec.kicker}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "999px",
              border: "1px solid rgba(138, 209, 162, 0.4)",
              background: "rgba(138, 209, 162, 0.12)",
              padding: "8px 18px",
              fontSize: "14px",
              fontWeight: 600,
              color: "#8ad1a2",
              letterSpacing: "0.08em",
            }}
          >
            {spec.localeBadge}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            maxWidth: "980px",
            position: "relative",
          }}
        >
          <div
            style={{
              fontSize: "54px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: "#f7f4ee",
            }}
          >
            {spec.title}
          </div>
          <div
            style={{
              fontSize: "23px",
              lineHeight: 1.45,
              color: "#bdd0c5",
              maxWidth: "920px",
            }}
          >
            {spec.subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(138, 209, 162, 0.22)",
            paddingTop: "22px",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {spec.tags.slice(0, 4).map((tag) => (
              <div
                key={tag}
                style={{
                  display: "flex",
                  alignItems: "center",
                  borderRadius: "999px",
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                  background: "rgba(255, 255, 255, 0.05)",
                  padding: "7px 15px",
                  fontSize: "14px",
                  color: "#d9e6de",
                }}
              >
                {tag}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "15px",
              color: "#8ad1a2",
              letterSpacing: "0.04em",
            }}
          >
            {`abyan-portofolio.cloud.run${spec.routePath}`}
          </div>
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE },
  );
}
