import ScreenSizeWarning from "@/components/common/ScreenSizeWarning";

export const metadata = {
  title: "Screen Size Warning Test",
};

export default function TestScreenWarning() {
  return (
    <div style={{ padding: '20px', minHeight: '100vh' }}>
      <ScreenSizeWarning />
      <h1>Screen Size Warning Test Page</h1>
      <p>This page is used to test the screen size warning component.</p>
      <p>
        <strong>Test Instructions:</strong>
      </p>
      <ul>
        <li>Resize your browser window to ≤1200px width to see the warning</li>
        <li>The warning should appear automatically on small screens</li>
        <li>The warning should auto-close after 3 seconds</li>
        <li>You can also manually close it by clicking the × button</li>
        <li>Once dismissed, it won't show again in the same session</li>
      </ul>
      <p>
        <strong>Current screen width:</strong> <span id="screen-width">Loading...</span>px
      </p>
      
      <script dangerouslySetInnerHTML={{
        __html: `
          function updateScreenWidth() {
            document.getElementById('screen-width').textContent = window.innerWidth;
          }
          updateScreenWidth();
          window.addEventListener('resize', updateScreenWidth);
        `
      }} />
    </div>
  );
} 