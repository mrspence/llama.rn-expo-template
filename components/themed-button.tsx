import { TouchableOpacity, type TouchableOpacityProps } from "react-native";

import { useThemeColor } from "@/hooks/use-theme-color";

export type ThemedTouchableOpacityProps = TouchableOpacityProps & {
	lightColor?: string;
	darkColor?: string;
};

export function ThemedButton({
	lightColor,
	darkColor,
	...otherProps
}: ThemedTouchableOpacityProps) {
	const color = useThemeColor({ light: lightColor, dark: darkColor }, "text");

	return (
		<TouchableOpacity
			{...otherProps}
			style={[
				{
					display: "flex",
					justifyContent: "center",
					alignItems: "center",
					borderColor: color,
					backgroundColor: "rgba(200, 200, 200, 0.75)",
					borderWidth: 1,
					borderStyle: "solid",
					borderRadius: 16,
					paddingVertical: 8,
					paddingHorizontal: 16,
				},
				otherProps.style,
			]}
		/>
	);
}
