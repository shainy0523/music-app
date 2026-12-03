
import { Track } from "@/src/data/music";
import { useThemeStore } from "@/src/stores/theme.store";
import { Colors } from "@/src/theme/color";
import {
    Pressable,
    StyleSheet,
    Text
} from "react-native";
import Artwork from "../common/Artwork";

interface Props {
    track: Track;
    onPress?: () => void;
}

export default function TrackCard({ track, onPress }: Props) {
    const theme = useThemeStore((state) => state.theme);
    const colors = Colors[theme];

    return (
        <Pressable style={styles.container} onPress={onPress}>
            <Artwork uri={track.artwork} style={styles.artwork} />

            <Text
                style={[styles.title, { color: colors.text }]}
                numberOfLines={1}
            >
                {track.title}
            </Text>

            <Text
                style={[styles.artist, { color: colors.textSecondary }]}
                numberOfLines={1}
            >
                {track.artist}
            </Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        width: 145,
        marginRight: 16,
    },

    artwork: {
        width: 145,
        height: 145,
        borderRadius: 14,
        backgroundColor: "#292333",
    },

    title: {
        fontSize: 14,
        fontWeight: "700",
        marginTop: 10,
    },

    artist: {
        fontSize: 12,
        marginTop: 4,
    },
});