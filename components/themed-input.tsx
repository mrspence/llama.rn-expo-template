import { TextInput, type TextInputProps } from "react-native";

import { useThemeColor } from "@/hooks/use-theme-color";

export type ThemedTextInputProps = TextInputProps & {
	lightColor?: string;
	darkColor?: string;
};

export function ThemedInput({
	lightColor,
	darkColor,
	...otherProps
}: ThemedTextInputProps) {
	const color = useThemeColor({ light: lightColor, dark: darkColor }, "text");

	return (
		<TextInput
			style={{
				display: "flex",
				justifyContent: "center",
				alignItems: "center",
				borderColor: color,
				backgroundColor: "rgba(200, 200, 200, 0.25)",
				borderWidth: 1,
				borderStyle: "solid",
				borderRadius: 16,
				paddingVertical: 8,
				paddingHorizontal: 16,
				color,
			}}
			{...otherProps}
		/>
	);
}
