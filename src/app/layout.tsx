import type { Metadata } from "next";
import "@tensorpass/aiconnect-react/styles.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocuMate — AI Documentation Assistant",
  description:
    "Ask questions about PulseCloud API documentation using your own AI account powered by TensorPass AI Connect and MCP.",
};

// Runs before hydration so the saved theme (and TensorPass modal theme) apply with zero flash.
const themeBootstrapScript = `
(function () {
  try {
    var stored = localStorage.getItem('documate:theme');
    var theme = stored === 'light' || stored === 'dark' ? stored : 'dark';
    var root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-aic-theme', theme);
  } catch (e) {
    document.documentElement.classList.add('dark');
    document.documentElement.setAttribute('data-aic-theme', 'dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" data-aic-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body className="bg-white font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
