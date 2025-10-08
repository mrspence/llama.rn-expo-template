import { useThemeColor } from "@/hooks/use-theme-color";
import {
	initLlama,
	type LlamaContext,
	type RNLlamaOAICompatibleMessage,
} from "llama.rn";
import { useCallback, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import ReactNativeBlobUtil from "react-native-blob-util";
import { ThemedButton } from "./themed-button";
import { ThemedInput } from "./themed-input";
import { ThemedText } from "./themed-text";
import { ThemedView } from "./themed-view";

type Status =
	| "none"
	| "downloading"
	| "downloaded"
	| "loading"
	| "loaded"
	| "thinking";

const stopWords = [
	"</s>",
	"<|end|>",
	"<|eot_id|>",
	"<|end_of_text|>",
	"<|im_end|>",
	"<|EOT|>",
	"<|END_OF_TURN_TOKEN|>",
	"<|end_of_turn|>",
	"<|endoftext|>",
];

export default function AI() {
	const background = useThemeColor({}, "background");

	const [ggufUrl, setGgufUrl] = useState(
		"https://huggingface.co/unsloth/Llama-3.2-3B-Instruct-GGUF/resolve/main/Llama-3.2-3B-Instruct-Q4_0.gguf",
	);
	const [status, setStatus] = useState<Status>("none");
	const [error, setError] = useState<string>();
	const [progress, setProgress] = useState<number>(0);
	const [context, setContext] = useState<LlamaContext>();
	const [messages, setMessages] = useState<RNLlamaOAICompatibleMessage[]>([]);
	const [newMessage, setNewMessage] = useState<string>("");
	const [pendingSystemMessage, setPendingSystemMessage] = useState<string>("");

	const scrollViewRef = useRef<ScrollView>(null);

	const download = useCallback(async () => {
		if (status !== "none" && status !== "downloaded") return;

		setProgress(0);
		setError(undefined);
		setStatus("downloading");

		const modelName = `${ggufUrl.replace(/[^a-zA-Z0-9]/g, "_")}.gguf`;
		const path = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${modelName}`;

		const exists = await ReactNativeBlobUtil.fs.exists(path);

		if (!exists) {
			const task = ReactNativeBlobUtil.config({
				fileCache: true,
				path,
			})
				.fetch("GET", ggufUrl)
				.progress((received, total) => {
					setProgress(Number(received) / Number(total));
				});

			await task;
		}

		setStatus("downloaded");
	}, [status, ggufUrl]);

	const resetMessages = useCallback(() => {
		setMessages([
			{
				role: "system",
				content:
					"This is a conversation between user and assistant, a friendly chatbot.",
			},
		]);
	}, []);

	const chat = useCallback(async () => {
		if (status !== "downloaded" && status !== "loaded") return;

		setStatus("loading");

		if (context) {
			await context.release();
			setContext(undefined);
		}

		const modelName = `${ggufUrl.replace(/[^a-zA-Z0-9]/g, "_")}.gguf`;
		const path = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${modelName}`;

		const llamaContext = await initLlama({
			model: path,
			use_mlock: true,
			n_ctx: 2048,
			n_gpu_layers: 1,
		});

		setContext(llamaContext);
		resetMessages();
		setStatus("loaded");
	}, [status, ggufUrl, context, resetMessages]);

	const sendMessage = useCallback(async () => {
		if (status === "thinking") return;
		if (!context) return;

		setStatus("thinking");

		const newUserMessage = { role: "user", content: newMessage };
		setMessages((prev) => [...prev, newUserMessage]);
		setNewMessage("");

		const result = await context.completion(
			{
				messages: [...messages, newUserMessage],
				n_predict: 100,
				stop: stopWords,
			},
			(data) => {
				setPendingSystemMessage(data.accumulated_text ?? "");
			},
		);

		setMessages((prev) => [...prev, { role: "system", content: result?.text }]);
		setPendingSystemMessage("");
		setStatus("loaded");
	}, [messages, context, newMessage, status]);

	// Automatically scroll to bottom when new messages appear
	const handleContentSizeChange = () => {
		scrollViewRef.current?.scrollToEnd({ animated: true });
	};

	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === "ios" ? "padding" : undefined}
		>
			<ThemedView style={{ flex: 1, padding: 10 }}>
				{error && <ThemedText style={{ color: "red" }}>{error}</ThemedText>}

				{/* Download model */}
				{status === "none" && (
					<ThemedView style={{ gap: 6 }}>
						<ThemedInput value={ggufUrl} onChangeText={setGgufUrl} />
						<ThemedButton onPress={download}>
							<ThemedText>Download</ThemedText>
						</ThemedButton>
					</ThemedView>
				)}

				{/* Show download progress */}
				{status === "downloading" && (
					<ThemedView>
						<ThemedText>
							Downloading... {(progress * 100).toFixed(2)}%
						</ThemedText>
					</ThemedView>
				)}

				{/* Model downloaded */}
				{status === "downloaded" && (
					<ThemedView>
						<ThemedText>Downloaded Model. Start chatting?</ThemedText>
						<ThemedButton onPress={chat}>
							<ThemedText>Chat</ThemedText>
						</ThemedButton>
					</ThemedView>
				)}

				{/* Model loading */}
				{status === "loading" && (
					<ThemedView>
						<ThemedText>Loading model into memory...</ThemedText>
					</ThemedView>
				)}

				{/* Chat interface */}
				{(status === "loaded" || status === "thinking") && (
					<View style={{ flex: 1 }}>
						<ScrollView
							ref={scrollViewRef}
							onContentSizeChange={handleContentSizeChange}
							contentContainerStyle={{ paddingBottom: 100 }}
						>
							{[
								...messages,
								...(pendingSystemMessage.length > 0
									? [
											{
												role: "system",
												content: pendingSystemMessage,
											},
										]
									: []),
							].map((message, index) => (
								<ThemedView
									key={message.content + index.toString()}
									style={[
										{
											marginVertical: 4,
											alignSelf:
												message.role === "user" ? "flex-end" : "flex-start",
											maxWidth: "80%",
										},
									]}
								>
									<ThemedText style={{ fontWeight: "bold" }}>
										{message.role}
									</ThemedText>
									<ThemedText>
										{typeof message.content === "string" ? message.content : ""}
									</ThemedText>
								</ThemedView>
							))}

							{messages.length > 1 && status === "loaded" && (
								<ThemedView style={{ justifyContent: "center" }}>
									<ThemedButton
										onPress={() => {
											resetMessages();
										}}
										style={{
											margin: "auto",
											paddingVertical: 6,
											backgroundColor: "transparent",
											marginTop: 12,
										}}
									>
										<ThemedText>Clear Chat</ThemedText>
									</ThemedButton>
								</ThemedView>
							)}
						</ScrollView>

						{/* Input Bar */}
						<View
							style={{
								position: "absolute",
								bottom: 0,
								left: 0,
								right: 0,
								flexDirection: "row",
								alignItems: "center",
								gap: 6,
								paddingVertical: 8,
								backgroundColor: background,
							}}
						>
							<View style={{ flex: 1 }}>
								<ThemedInput
									value={newMessage}
									onChangeText={setNewMessage}
									editable={status === "loaded"}
								/>
							</View>
							<ThemedButton
								onPress={sendMessage}
								disabled={status !== "loaded"}
							>
								<ThemedText>
									{status === "thinking" ? "Thinking..." : "Send"}
								</ThemedText>
							</ThemedButton>
						</View>
					</View>
				)}
			</ThemedView>
		</KeyboardAvoidingView>
	);
}
