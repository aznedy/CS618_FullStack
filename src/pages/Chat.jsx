import { Header } from '../components/Header.jsx'
import { ChatPanel } from '../components/ChatPanel.jsx'
export function Chat() {
  return (
    <div style={{ padding: 8 }}>
      <Header />
      <br />
      <hr />
      <br />
      <ChatPanel />
    </div>
  )
}
