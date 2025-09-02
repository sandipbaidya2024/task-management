import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="index" 
        options={{ 
          headerShown: false,
          title: "Welcome" 
        }} 
      />
      <Stack.Screen 
        name="Login" 
        options={{ 
          title: "Login",
          headerShown: false
        }} 
      />
      <Stack.Screen 
        name="Register" 
        options={{ 
          title: "Register",
          headerShown: false
        }} 
      />
    </Stack>
  );
}