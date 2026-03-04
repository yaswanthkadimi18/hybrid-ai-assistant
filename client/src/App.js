import Chat from "./components/Chat";


function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-gray-900 border-b border-gray-800 p-4 text-center">
        <h1 className="text-xl font-semibold tracking-wide">Hybrid AI Assistant</h1>
      </header>
      <main className="flex-1 flex justify-center items-center p-4">
        <Chat />
      </main>
    </div>
  );
}

export default App;
