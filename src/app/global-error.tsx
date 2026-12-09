"use client";

/**
 * Replaces the root layout when it fails, so it carries its own document and
 * inline styles (global CSS is not guaranteed here).
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#faf7f2",
          color: "#150b24",
          fontFamily: "Tajawal, system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <main
          role="alert"
          style={{
            maxWidth: "520px",
            width: "100%",
            textAlign: "center",
            background: "#fffdf8",
            border: "1px solid #e5dbd2",
            borderRadius: "24px",
            padding: "48px 28px",
          }}
        >
          <p style={{ margin: "0 0 12px", color: "#a81b5e", fontWeight: 700, fontSize: "13px" }}>
            خطأ غير متوقع
          </p>
          <h1 style={{ margin: "0 0 12px", fontSize: "28px", lineHeight: 1.3 }}>
            المتجر ما اتحمّلش
          </h1>
          <p style={{ margin: "0 0 28px", color: "#5f5566", lineHeight: 1.8 }}>
            حصلت مشكلة في تحميل الصفحة الأساسية. جرّب تحديث الصفحة، ولو المشكلة كملت كلّمنا.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              minHeight: "48px",
              padding: "0 26px",
              borderRadius: "10px",
              border: "0",
              background: "#150b24",
              color: "#faf7f2",
              fontSize: "16px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            جرّب تاني
          </button>
          <p style={{ margin: "24px 0 0", fontSize: "12px", color: "#5f5566" }}>
            لو الخطأ اتكرر، ابعتلنا وقت المشكلة من صفحة التواصل.
          </p>
        </main>
      </body>
    </html>
  );
}
