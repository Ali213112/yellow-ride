import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Yellow Ride - Admin Panel',
  description: 'Admin dashboard for Yellow Ride',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              console.log('%c🟡 Yellow Ride Admin Panel', 'color: #FFD700; font-size: 16px; font-weight: bold;');
              console.log('%cYellow Network ClearNode connection logs will appear here', 'color: #666; font-size: 12px;');
            `,
          }}
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}

