import { router, Stack } from "expo-router";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "No encontrada" }} />
      <View className="flex-1 items-center justify-center bg-background p-6">
        <Text variant="title" className="mb-4">
          Pantalla no encontrada
        </Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Volver a Interclubs"
          onPress={() => router.replace("/")}
          className="min-h-[44px] min-w-[44px] items-center justify-center px-4"
        >
          <Text className="text-primary underline">Volver a Interclubs</Text>
        </Pressable>
      </View>
    </>
  );
}
