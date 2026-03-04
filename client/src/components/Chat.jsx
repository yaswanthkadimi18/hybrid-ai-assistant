import React, { useState } from 'react'

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  //When we send messages it appears on the box after 1sec AI reply appears
  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      text: input,
      sender: "user"
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setTimeout(() => {
      const aiMessage = {
        text: "This is a simulated AI response.",
        sender: "ai",
      };
      setInput((prev) => [...prev, aiMessage])
    }, 1000);
  }

  return (
    <div className='w-full max-w-2xl bg-gray-900 border border-gray-800 rounded-xl shadow-lg flex flex-col h-[500px]'>
      <div className='flex-1 overflow-y-auto p-4 space-y-3'>
        {messages.map((msg, index) => (
          <div key={index} className={`p-3 rounded-lg max-w-xs ${msg.sender === "user" ? "bg-blue-600 self-end" : "bg-gray-700 self-start"}`}>
            {msg.text}
          </div>
        ))}
      </div>

      <div className='border-t border-gray-800 p-3 flex gap-2'>
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder='Type your message...' className='flex-1 bg-gray-800 text-white px-3 py-2 rounded-lg outline-none' onKeyDown={(e) => e.key === "Enter" && handleSend()} />
        <button onClick={handleSend} className='bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg'>
          Send
        </button>
      </div>
    </div>
  )
}

export default Chat