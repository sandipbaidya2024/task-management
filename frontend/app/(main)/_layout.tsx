import { Stack, useRouter } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';

// CustomHeader কম্পোনেন্ট
const CustomHeader = ({ setFilterModalVisible, setModalVisible }) => {
    const router = useRouter();
    const [userName, setUserName] = useState('User');

    useEffect(() => {
        const fetchUserName = async () => {
            // AsyncStorage থেকে ইউজারনেম নিয়ে আসার লজিক এখানে থাকতে পারে
            // const storedUser = await AsyncStorage.getItem('userName');
            // if (storedUser) {
            //     setUserName(storedUser);
            // }
        };
        fetchUserName();
    }, []);

    const handleLogout = async () => {
        await AsyncStorage.removeItem('auth_token');
        router.replace('/(auth)/Login');
    };

    const hour = new Date().getHours();
    let greeting = "Good Evening 🌙";
    if (hour < 12) greeting = "Good Morning ☀️";
    else if (hour < 18) greeting = "Good Afternoon 🌤️";
  
    return (
      <LinearGradient
        colors={["#3b82f6", "#9333ea"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={headerStyles.header}
      >
        <View style={headerStyles.leftContainer}>
          <Image
            source={{ uri: "https://i.pravatar.cc/100" }} // demo avatar
            style={headerStyles.avatar}
          />
          <View>
            <Text style={headerStyles.greeting}>{greeting}</Text>
            <Text style={headerStyles.userName}>{userName}</Text>
          </View>
        </View>
  
        <View style={headerStyles.rightContainer}>
            <TouchableOpacity onPress={() => setFilterModalVisible(true)} style={headerStyles.iconButton}>
                <MaterialIcons name="filter-list" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setModalVisible(true); }} style={headerStyles.iconButton}>
                <Ionicons name="add" size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout} style={headerStyles.iconButton}>
                <MaterialIcons name="logout" size={24} color="white" />
            </TouchableOpacity>
        </View>
      </LinearGradient>
    );
};

// স্টাইলগুলো headerStyles অবজেক্টে রাখা হয়েছে
const headerStyles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingTop: 50,
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        elevation: 6,
    },
    leftContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: 45,
        height: 45,
        borderRadius: 22,
        marginRight: 10,
        borderWidth: 2,
        borderColor: "#fff",
    },
    greeting: {
        color: "#fff",
        fontSize: 14,
        opacity: 0.9,
    },
    userName: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "bold",
    },
    rightContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconButton: {
        marginLeft: 15,
    },
});

export default function MainLayout() {
    return (
        <Stack>
            <Stack.Screen
                name="index"
                options={{
                    headerShown: false,
                }}
            />
        </Stack>
    );
}