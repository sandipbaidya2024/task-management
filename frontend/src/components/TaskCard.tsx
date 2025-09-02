// src/components/TaskCard.js

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';

// স্ট্যাটাস এবং প্রায়োরিটির জন্য রঙের ম্যাপিং
const getStatusColor = (status) => {
    switch (status) {
        case 'Pending': return '#FFB74D';
        case 'Ongoing': return '#64B5F6';
        case 'Complete': return '#81C784';
        case 'Cancel': return '#E57373';
        default: return '#BDBDBD';
    }
};

const getPriorityColor = (priority) => {
    switch (priority) {
        case 'Low': return '#81C784';
        case 'Medium': return '#FFB74D';
        case 'High': return '#E57373';
        case 'Emergency': return '#EF5350';
        default: return '#BDBDBD';
    }
};

const TaskCard = ({ item, openEditModal, handleDeleteTask, formatDate, openViewModal }) => {
    const isOverdue = new Date(item.dueDate) < new Date() && item.status !== 'Complete';
    
    return (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.actionButtons}>
                    {/* View Button - নতুন যোগ করা */}
                    <TouchableOpacity onPress={() => openViewModal(item)} style={styles.iconButton}>
                        <MaterialIcons name="visibility" size={20} color="#4285F4" />
                    </TouchableOpacity>
                    {/* Edit Button */}
                    <TouchableOpacity onPress={() => openEditModal(item)} style={styles.iconButton}>
                        <MaterialIcons name="edit" size={20} color="#616161" />
                    </TouchableOpacity>
                    {/* Delete Button */}
                    <TouchableOpacity onPress={() => handleDeleteTask(item._id)} style={styles.iconButton}>
                        <MaterialIcons name="delete" size={20} color="#EF5350" />
                    </TouchableOpacity>
                </View>
            </View>
            <Text style={styles.description} numberOfLines={2}>
                {item.description}
            </Text>
            <View style={styles.cardFooter}>
                <View style={styles.badgesContainer}>
                    {/* Status Badge */}
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                        <Text style={styles.statusText}>{item.status}</Text>
                    </View>
                    {/* Priority Badge */}
                    <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
                        <Text style={styles.statusText}>{item.priority}</Text>
                    </View>
                </View>
                <View style={styles.dueDateContainer}>
                    <MaterialIcons 
                        name="calendar-today" 
                        size={16} 
                        color={isOverdue ? '#EF5350' : '#757575'} 
                    />
                    <Text style={[styles.dueDateText, isOverdue && styles.overdueText]}>
                        {formatDate(item.dueDate)}
                    </Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
        marginVertical: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#212121',
        flex: 1,
    },
    actionButtons: {
        flexDirection: 'row',
    },
    iconButton: {
        marginLeft: 15,
        padding: 5,
    },
    description: {
        fontSize: 14,
        color: '#616161',
        marginBottom: 10,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    badgesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    priorityBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        marginLeft: 8,
    },
    statusText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    dueDateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dueDateText: {
        fontSize: 12,
        color: '#757575',
        marginLeft: 5,
    },
    overdueText: {
        color: '#EF5350',
        fontWeight: 'bold',
    },
});

export default TaskCard;