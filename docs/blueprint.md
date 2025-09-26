# **App Name**: Omniscient AI

## Core Features:

- Voice Interaction with Barge-in: Enable users to interact via voice, including interrupting the bot's speech to ask a new question. The system will immediately stop the current TTS output and process the new input.
- Emotion/Tone Adaptation: The TTS engine should vary the bot's speaking tone (e.g., pace, pitch) slightly based on the complexity or urgency of the topic, or to match the chosen persona more effectively.
- Visual Feedback Indicators: Display clear visual indicators for Idle, Listening, Thinking/Responding, and Interrupted states to provide feedback on the bot's current activity.
- External Data Integration (RAG): Integrate a mechanism to query a live, external knowledge source (e.g., a modern search API) to answer questions about current events. The bot must use this tool to answer questions about events that occurred after the LLM's typical training cut-off date.
- Knowledge Citation: For factual answers, the text output in the chat window should include a citation or link back to the source data retrieved by the RAG system.
- User Preferences & Memory: Implement a feature that saves the preferences of the user, such as responding to height/weight/distance questions with metric units first.
- Contextual Awareness & Correction: Allow users to correct the bot. The bot will acknowledge the correction, apologize, and update its knowledge for the current session. It will also implement self-correction by pausing briefly and correcting its statements in real-time.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) to convey intelligence and reliability. Based on the idea of a 'knowledgeable Oracle,' deep blue is reminiscent of classic educational institutions while also being futuristic and high-tech. This darker primary color requires a light-on-dark color scheme.
- Background color: Light gray (#EEEEEE), a heavily desaturated shade of blue, creating a subtle contrast and a modern feel.
- Accent color: Complementary purple (#9C27B0), which is near to the primary blue on the color wheel. It will be applied in places to give additional information on sections, options or selections
- Body and headline font: 'PT Sans', a humanist sans-serif that is both modern and has some warmth, personality.
- Use minimalist, clear icons to represent actions and information. Icons should be monochromatic, using the primary color to ensure consistency.
- A clean, card-based layout will organize information efficiently. Prioritize a simple, intuitive interface with voice as the primary mode of interaction.
- Use subtle transitions and animations to provide feedback and enhance the user experience without being distracting. For example, a smooth fade-in effect when displaying search results or acknowledging a voice command.