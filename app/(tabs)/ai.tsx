import AI from "@/components/ai";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Fonts } from "@/constants/theme";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TabTwoScreen() {
	return (
		<SafeAreaView style={{ flex: 1 }}>
			<ThemedView style={{ flex: 1, paddingTop: 16, paddingHorizontal: 16 }}>
				<ThemedView style={styles.titleContainer}>
					<ThemedText
						type="title"
						style={{
							fontFamily: Fonts.rounded,
						}}
					>
						Local AI
					</ThemedText>
				</ThemedView>
				<ThemedText>
					Chat with a local AI (model downloaded from Huggingface)
				</ThemedText>

				<AI />
			</ThemedView>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	headerImage: {
		color: "#808080",
		bottom: -90,
		left: -35,
		position: "absolute",
	},
	titleContainer: {
		flexDirection: "row",
		gap: 8,
	},
});
