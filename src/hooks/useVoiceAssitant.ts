import { useEffect, useState } from "react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

export const useVoiceAssistant = () => {

  const {
    transcript,
    interimTranscript,
    finalTranscript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const [isAwake, setIsAwake] = useState(false);
  const [assistantText, setAssistantText] = useState("");

  const speak = (text: string) => {

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    const utter = new SpeechSynthesisUtterance(text);

    utter.rate = 1;
    utter.pitch = 1;

    utter.onstart = () => {
      setAssistantText(text);
    };

    window.speechSynthesis.speak(utter);
  };

  /* START MICROPHONE */

  useEffect(() => {

    if (!browserSupportsSpeechRecognition) return;

    SpeechRecognition.startListening({
      continuous: true,
      interimResults: true,
      language: "en-US",
    });

  }, [browserSupportsSpeechRecognition]);

  /* AUTO RESTART MIC */

  useEffect(() => {

    const interval = setInterval(() => {

      if (!listening) {

        SpeechRecognition.startListening({
          continuous: true,
          interimResults: true,
          language: "en-US",
        });

      }

    }, 3000);

    return () => clearInterval(interval);

  }, [listening]);

  /* WAKE WORD DETECTION */

  useEffect(() => {

    const text = (transcript + " " + interimTranscript).toLowerCase();

    if (!isAwake && text.includes("hey anvi")) {

      setIsAwake(true);

      speak("Hello. I am ANVI. How can I help you?");

      resetTranscript();

    }

  }, [transcript, interimTranscript]);

  /* PROCESS COMMAND */

  useEffect(() => {

    if (!isAwake) return;

    if (!finalTranscript) return;

    const command = finalTranscript.toLowerCase();

    if (command.length < 3) return;

    processCommand(command);

    resetTranscript();

  }, [finalTranscript]);

  const processCommand = (command: string) => {

    /* OFFLINE COMMANDS */

    if (command.includes("time")) {

      speak(`The time is ${new Date().toLocaleTimeString()}`);
      return;

    }

    if (command.includes("date")) {

      speak(`Today is ${new Date().toDateString()}`);
      return;

    }

    if (command.includes("sleep")) {

      speak("Going to sleep");
      setIsAwake(false);
      return;

    }

    /* DEFAULT */

    speak("Sorry, I did not understand that command.");

  };

  const manualWake = () => {

    setIsAwake(true);

    speak("Hello. How can I help you?");

  };

  return {

    isAwake,
    assistantText,
    transcript,
    listening,
    manualWake,

  };

};