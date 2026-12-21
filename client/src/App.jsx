import { AppProviders } from "./app/providers/AppProviders";
import { AppRoutes } from "./app/routes/AppRoutes";
import { SportifyChatbot } from "./features/Chatbot/components/SportifyChatbot";
import { SportifyIntro } from "./features/Intro";

export default function App() {
  return (
    <AppProviders>
      <SportifyIntro />
      <AppRoutes />
      <SportifyChatbot />
    </AppProviders>
  );
}