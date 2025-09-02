import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import React, { useEffect, useState, useRef } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View, Image, ScrollView } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import TaskCard from '../../src/components/TaskCard';

// CustomHeader কম্পোনেন্ট
const CustomHeader = ({
    setFilterModalVisible,
    setModalVisible,
    selectedStatus,
    setSelectedStatus,
}) => {
    const router = useRouter();
    const [userName, setUserName] = useState("User");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
    });

    const dropdownButtonRef = useRef(null);
    const statusOptions = ["All", "Pending", "Ongoing", "Complete", "Cancel"];

    useEffect(() => {
        const fetchUserData = async () => {
            const storedUser = await AsyncStorage.getItem("userName");
            if (storedUser) {
                setUserName(storedUser);
            }
        };
        fetchUserData();
    }, []);

    const handleLogout = async () => {
        await AsyncStorage.removeItem("auth_token");
        router.replace("/(auth)/Login");
    };

    // button position measure
    const toggleDropdown = () => {
        if (dropdownButtonRef.current) {
            dropdownButtonRef.current.measureInWindow((x, y, width, height) => {
                setDropdownPosition({ x, y, width, height });
                setDropdownOpen(!dropdownOpen);
            });
        }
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
            style={styles.header}
        >
            <View style={styles.leftContainer}>
                <Image source={{ uri: "https://i.pravatar.cc/100" }} style={styles.avatar} />
                <View>
                    <Text style={styles.greeting}>{greeting}</Text>
                    <Text style={styles.userName}>{userName}</Text>
                </View>
            </View>

            <View style={styles.rightContainer}>
                {/* Status Dropdown Button */}
                <TouchableOpacity
                    ref={dropdownButtonRef}
                    style={styles.headerDropdownButton}
                    onPress={toggleDropdown}
                >
                    <MaterialIcons name="filter-list" size={20} color="white" />
                    <Text style={styles.headerDropdownText}>{selectedStatus}</Text>
                    <MaterialIcons
                        name={dropdownOpen ? "keyboard-arrow-up" : "keyboard-arrow-down"}
                        size={20}
                        color="white"
                    />
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setFilterModalVisible(true)}
                    style={styles.iconButton}
                >
                    <MaterialIcons name="filter-list" size={24} color="white" />
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => setModalVisible(true)}
                    style={styles.iconButton}
                >
                    <Ionicons name="add" size={24} color="white" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleLogout} style={styles.iconButton}>
                    <MaterialIcons name="logout" size={24} color="white" />
                </TouchableOpacity>
            </View>

            {/* Dropdown Menu */}
            {dropdownOpen && (
                <Modal transparent animationType="none" visible={dropdownOpen}>
                    <TouchableOpacity
                        style={{ flex: 1 }}
                        activeOpacity={1}
                        onPress={() => setDropdownOpen(false)}
                    >
                        <View
                            style={[
                                styles.headerDropdownMenu,
                                {
                                    top: dropdownPosition.y + dropdownPosition.height + 5,
                                    left: dropdownPosition.x,
                                    width: dropdownPosition.width,
                                },
                            ]}
                        >
                            {statusOptions.map((status) => (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        styles.headerDropdownOption,
                                        selectedStatus === status && styles.headerDropdownOptionSelected,
                                    ]}
                                    onPress={() => {
                                        setSelectedStatus(status);
                                        setDropdownOpen(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.headerDropdownOptionText,
                                            selectedStatus === status &&
                                            styles.headerDropdownOptionTextSelected,
                                        ]}
                                    >
                                        {status}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </TouchableOpacity>
                </Modal>
            )}
        </LinearGradient>
    );
};

const Index = () => {
    const router = useRouter();
    const [tasks, setTasks] = useState([]);
    const [filteredTasks, setFilteredTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [filterModalVisible, setFilterModalVisible] = useState(false);
    const [viewModalVisible, setViewModalVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [editingTask, setEditingTask] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'Pending',
        priority: 'Medium',
        createdDate: new Date(),
        lastUpdateDate: new Date(),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const [selectedStatus, setSelectedStatus] = useState('All');
    const [selectedPriority, setSelectedPriority] = useState('All');
    const [selectedWeek, setSelectedWeek] = useState(null);
    const [showCalendar, setShowCalendar] = useState(false);
    const [showCreatedDatePicker, setShowCreatedDatePicker] = useState(false);
    const [showUpdateDatePicker, setShowUpdateDatePicker] = useState(false);
    const [showDueDatePicker, setShowDueDatePicker] = useState(false);
    const [shareEmail, setShareEmail] = useState('');
    const [shareAccess, setShareAccess] = useState('view');

    const statusOptions = ['All', 'Pending', 'Ongoing', 'Complete', 'Cancel'];
    const priorityOptions = ['All', 'Low', 'Medium', 'High', 'Emergency'];
    const statusDropdownOptions = ['Pending', 'Ongoing', 'Complete', 'Cancel'];
    const priorityDropdownOptions = ['Low', 'Medium', 'High', 'Emergency'];

    useEffect(() => {
        fetchTasks();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [tasks, selectedStatus, selectedPriority, selectedWeek]);

    const fetchTasks = async () => {
        const auth_token = await AsyncStorage.getItem('auth_token');
        setLoading(true);
        try {
            const response = await axios.get('http://192.168.31.140:5000/task/getAllTask', {
                headers: { Authorization: `Bearer ${auth_token}` }
            });
            setTasks(response.data);
            setFilteredTasks(response.data);
        } catch (error) {
            if (error.response && error.response.status === 401) {
                Alert.alert('Session Expired', 'Your session has expired. Please log in again.');
                await AsyncStorage.removeItem('auth_token');
                router.replace('/(auth)/Login');
            } else {
                Alert.alert('Error', error.response?.data?.error || 'Failed to fetch tasks');
            }
        } finally {
            setLoading(false);
        }
    };

    const openViewModal = (task) => {
        setSelectedTask(task);
        setViewModalVisible(true);
    };

    const createTask = async () => {
        const auth_token = await AsyncStorage.getItem('auth_token');
        if (!formData.title) {
            Alert.alert('Error', 'Title is required');
            return;
        }

        try {
            const response = await axios.post('http://192.168.31.140:5000/task/createTask', formData, {
                headers: { Authorization: `Bearer ${auth_token}` }
            });
            setTasks([response.data, ...tasks]);
            setModalVisible(false);
            resetForm();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to create task');
        }
    };

    const updateTask = async () => {
        const auth_token = await AsyncStorage.getItem('auth_token');
        try {
            const updateData = {
                title: formData.title,
                description: formData.description,
                status: formData.status,
                priority: formData.priority,
                lastUpdateDate: new Date(),
                dueDate: formData.dueDate
            };
            const response = await axios.put(
                `http://192.168.31.140:5000/task/updateTask/${editingTask._id}`,
                updateData,
                { headers: { Authorization: `Bearer ${auth_token}` } }
            );
            setTasks(tasks.map(task =>
                task._id === editingTask._id ? response.data : task
            ));
            setModalVisible(false);
            resetForm();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to update task');
        }
    };

    const deleteTask = async (taskId) => {
        const auth_token = await AsyncStorage.getItem('auth_token');
        try {
            await axios.delete(`http://192.168.31.140:5000/task/deleteTask/${taskId}`, {
                headers: { Authorization: `Bearer ${auth_token}` }
            });
            setTasks(tasks.filter(task => task._id !== taskId));
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to delete task');
        }
    };

    const shareTask = async () => {
        const auth_token = await AsyncStorage.getItem('auth_token');
        if (!shareEmail) {
            Alert.alert('Error', 'Please enter an email address');
            return;
        }

        try {
            await axios.post('http://192.168.31.140:5000/task/shareTask', {
                taskId: editingTask?._id,
                email: shareEmail,
                access: shareAccess
            }, { headers: { Authorization: `Bearer ${auth_token}` } });
            Alert.alert('Success', 'Task shared successfully');
            setShareEmail('');
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to share task');
        }
    };

    const applyFilters = () => {
        let result = [...tasks];
        if (selectedStatus !== 'All') {
            result = result.filter(task => task.status === selectedStatus);
        }
        if (selectedPriority !== 'All') {
            result = result.filter(task => task.priority === selectedPriority);
        }
        if (selectedWeek) {
            const startDate = new Date(selectedWeek.startDate);
            const endDate = new Date(selectedWeek.endDate);
            result = result.filter(task => {
                const taskDate = new Date(task.dueDate);
                return taskDate >= startDate && taskDate <= endDate;
            });
        }
        setFilteredTasks(result);
    };

    const resetForm = () => {
        setFormData({
            title: '', description: '', status: 'Pending', priority: 'Medium',
            createdDate: new Date(), lastUpdateDate: new Date(), dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        setEditingTask(null);
        setShareEmail('');
        setShareAccess('view');
    };

    const openEditModal = (task) => {
        setEditingTask(task);
        setFormData({
            title: task.title, description: task.description, status: task.status, priority: task.priority,
            createdDate: new Date(task.createdDate), lastUpdateDate: new Date(), dueDate: new Date(task.dueDate),
        });
        setModalVisible(true);
    };

    const handleDateChange = (dateType, event, selectedDate) => {
        if (event?.type === "dismissed") {
            if (dateType === "created") setShowCreatedDatePicker(false);
            else if (dateType === "updated") setShowUpdateDatePicker(false);
            else setShowDueDatePicker(false);
            return;
        }

        if (selectedDate) {
            setFormData({
                ...formData,
                ...(dateType === "created" && { createdDate: selectedDate }),
                ...(dateType === "updated" && { lastUpdateDate: selectedDate }),
                ...(dateType === "due" && { dueDate: selectedDate }),
            });
        }

        if (dateType === "created") setShowCreatedDatePicker(false);
        else if (dateType === "updated") setShowUpdateDatePicker(false);
        else setShowDueDatePicker(false);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const handleWeekSelect = (day) => {
        const date = new Date(day.dateString);
        const dayOfWeek = date.getDay();
        const startDate = new Date(date);
        startDate.setDate(date.getDate() - dayOfWeek);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        setSelectedWeek({ startDate: startDate.toISOString().split('T')[0], endDate: endDate.toISOString().split('T')[0], label: `Week of ${formatShortDate(startDate)} to ${formatShortDate(endDate)}` });
        setShowCalendar(false);
    };

    const formatShortDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const clearFilters = () => {
        setSelectedStatus('All');
        setSelectedPriority('All');
        setSelectedWeek(null);
        setFilterModalVisible(false);
    };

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

    const renderTask = ({ item }) => (
        <TaskCard
            item={item}
            openEditModal={openEditModal}
            handleDeleteTask={deleteTask}
            formatDate={formatDate}
            openViewModal={openViewModal}
        />
    );

    return (
        <View style={styles.container}>
            <CustomHeader
                setFilterModalVisible={setFilterModalVisible}
                setModalVisible={setModalVisible}
                selectedStatus={selectedStatus}
                setSelectedStatus={setSelectedStatus}
            />
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text style={styles.loadingText}>Tasks loading...</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredTasks}
                    keyExtractor={(item) => item._id}
                    renderItem={renderTask}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <MaterialIcons name="assignment" size={60} color="#999" style={styles.emptyIcon} />
                            <Text style={styles.emptyText}>No tasks found</Text>
                            {selectedStatus !== 'All' || selectedPriority !== 'All' || selectedWeek ? (
                                <TouchableOpacity onPress={clearFilters}>
                                    <Text style={styles.clearFiltersText}>Clear Filters</Text>
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    }
                />
            )}

            {/* View Modal */}
            <Modal animationType="slide" transparent={true} visible={viewModalVisible}>
                <View style={styles.modalContainer}>
                    <View style={styles.viewModalContent}>
                        <View style={styles.viewModalHeader}>
                            <Text style={styles.viewModalTitle}>Task Details</Text>
                            <TouchableOpacity 
                                onPress={() => setViewModalVisible(false)}
                                style={styles.closeButton}
                            >
                                <MaterialIcons name="close" size={24} color="#3b82f6" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.viewModalBody}>
                            {selectedTask && (
                                <>
                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Title:</Text>
                                        <Text style={styles.detailText}>{selectedTask.title}</Text>
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Description:</Text>
                                        <Text style={[styles.detailText, styles.descriptionText]}>
                                            {selectedTask.description || 'No description provided'}
                                        </Text>
                                    </View>

                                    <View style={styles.detailRow}>
                                        <View style={styles.detailColumn}>
                                            <Text style={styles.detailLabel}>Status:</Text>
                                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedTask.status) }]}>
                                                <Text style={styles.statusText}>{selectedTask.status}</Text>
                                            </View>
                                        </View>

                                        <View style={styles.detailColumn}>
                                            <Text style={styles.detailLabel}>Priority:</Text>
                                            <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(selectedTask.priority) }]}>
                                                <Text style={styles.statusText}>{selectedTask.priority}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Due Date:</Text>
                                        <View style={styles.dateContainer}>
                                            <MaterialIcons name="calendar-today" size={20} color="#3b82f6" />
                                            <Text style={styles.detailText}>{formatDate(selectedTask.dueDate)}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.detailSection}>
                                        <Text style={styles.detailLabel}>Created Date:</Text>
                                        <View style={styles.dateContainer}>
                                            <MaterialIcons name="event-available" size={20} color="#3b82f6" />
                                            <Text style={styles.detailText}>{formatDate(selectedTask.createdDate)}</Text>
                                        </View>
                                    </View>

                                    {selectedTask.lastUpdateDate && (
                                        <View style={styles.detailSection}>
                                            <Text style={styles.detailLabel}>Last Updated:</Text>
                                            <View style={styles.dateContainer}>
                                                <MaterialIcons name="update" size={20} color="#3b82f6" />
                                                <Text style={styles.detailText}>{formatDate(selectedTask.lastUpdateDate)}</Text>
                                            </View>
                                        </View>
                                    )}
                                </>
                            )}
                        </ScrollView>

                        <View style={styles.viewModalFooter}>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.editButton]}
                                onPress={() => {
                                    setViewModalVisible(false);
                                    openEditModal(selectedTask);
                                }}
                            >
                                <MaterialIcons name="edit" size={20} color="white" />
                                <Text style={[styles.buttonText, { color: 'white', marginLeft: 5 }]}>Edit Task</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Task Creation/Edit Modal */}
            <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={() => { setModalVisible(false); resetForm(); }}>
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{editingTask ? 'Edit Task' : 'Create New Task'}</Text>
                        
                        <TextInput 
                            style={styles.input} 
                            placeholder="Title *" 
                            placeholderTextColor="#999" 
                            value={formData.title} 
                            onChangeText={(text) => setFormData({ ...formData, title: text })} 
                        />
                        
                        <TextInput 
                            style={[styles.input, styles.textArea]} 
                            placeholder="Description" 
                            placeholderTextColor="#999" 
                            multiline 
                            value={formData.description} 
                            onChangeText={(text) => setFormData({ ...formData, description: text })} 
                        />

                        {!editingTask && (
                            <TouchableOpacity style={styles.dateInput} onPress={() => { setShowCreatedDatePicker(true); }}>
                                <Text>Created Date: {formatDate(formData.createdDate)}</Text>
                                <MaterialIcons name="calendar-today" size={20} color="#3b82f6" />
                            </TouchableOpacity>
                        )}
                        
                        <TouchableOpacity style={styles.dateInput} onPress={() => { setShowDueDatePicker(true); }}>
                            <Text>Due Date: {formatDate(formData.dueDate)}</Text>
                            <MaterialIcons name="calendar-today" size={20} color="#3b82f6" />
                        </TouchableOpacity>
                        
                        {showCreatedDatePicker && (
                            <DateTimePicker
                                value={formData.createdDate || new Date()}
                                mode="date"
                                display="calendar"
                                onChange={(event, selectedDate) => handleDateChange("created", event, selectedDate)}
                            />
                        )}

                        {showUpdateDatePicker && (
                            <DateTimePicker
                                value={formData.lastUpdateDate || new Date()}
                                mode="date"
                                display="calendar"
                                onChange={(event, selectedDate) => handleDateChange("updated", event, selectedDate)}
                            />
                        )}

                        {showDueDatePicker && (
                            <DateTimePicker
                                value={formData.dueDate || new Date()}
                                mode="date"
                                display="calendar"
                                onChange={(event, selectedDate) => handleDateChange("due", event, selectedDate)}
                            />
                        )}

                        {/* Status Selection Menu */}
                        <View style={styles.pickerContainer}>
                            <Text style={styles.pickerLabel}>Status:</Text>
                            <View style={styles.selectionOptions}>
                                {statusDropdownOptions.map((status) => (
                                    <TouchableOpacity
                                        key={status}
                                        style={[
                                            styles.selectionOption,
                                            formData.status === status && styles.selectedSelectionOption,
                                            { backgroundColor: getStatusColor(status) }
                                        ]}
                                        onPress={() => {
                                            setFormData({ ...formData, status });
                                        }}
                                    >
                                        <Text style={[
                                            styles.selectionOptionText,
                                            formData.status === status && styles.selectedSelectionOptionText
                                        ]}>
                                            {status}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Priority Selection Menu */}
                        <View style={styles.pickerContainer}>
                            <Text style={styles.pickerLabel}>Priority:</Text>
                            <View style={styles.selectionOptions}>
                                {priorityDropdownOptions.map((priority) => (
                                    <TouchableOpacity
                                        key={priority}
                                        style={[
                                            styles.selectionOption,
                                            formData.priority === priority && styles.selectedSelectionOption,
                                            { backgroundColor: getPriorityColor(priority) }
                                        ]}
                                        onPress={() => {
                                            setFormData({ ...formData, priority });
                                        }}
                                    >
                                        <Text style={[
                                            styles.selectionOptionText,
                                            formData.priority === priority && styles.selectedSelectionOptionText
                                        ]}>
                                            {priority}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {editingTask && (
                            <View style={styles.shareOptions}>
                                <Text style={styles.pickerLabel}>Share Task:</Text>
                                <View style={styles.shareInputArea}>
                                    <TextInput
                                        style={[styles.input, { flex: 2, marginBottom: 0 }]}
                                        placeholder="Email address"
                                        placeholderTextColor="#999"
                                        value={shareEmail}
                                        onChangeText={setShareEmail}
                                        keyboardType="email-address"
                                    />
                                    <Text style={[styles.accessPicker, { flex: 1, padding: 15 }]}>
                                        {shareAccess === 'view' ? 'View' : 'Edit'}
                                    </Text>
                                </View>
                                <TouchableOpacity style={styles.shareButton} onPress={shareTask}>
                                    <MaterialIcons name="share" size={20} color="#2196F3" />
                                    <Text style={styles.shareButtonText}>Share Task</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => { setModalVisible(false); resetForm(); }}>
                                <Text style={[styles.buttonText, { color: 'black' }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.submitButton]} onPress={editingTask ? updateTask : createTask}>
                                <Text style={[styles.buttonText, { color: 'white' }]}> {editingTask ? 'Update' : 'Create'} </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Filter Modal */}
            <Modal animationType="slide" transparent={true} visible={filterModalVisible} onRequestClose={() => setFilterModalVisible(false)}>
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Filter Tasks</Text>

                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Status</Text>
                            <View style={styles.filterOptions}>
                                {statusOptions.map(status => (
                                    <TouchableOpacity
                                        key={status}
                                        style={[
                                            styles.filterOption,
                                            selectedStatus === status && styles.selectedFilterOption
                                        ]}
                                        onPress={() => setSelectedStatus(status)}
                                    >
                                        <Text style={[
                                            styles.filterOptionText,
                                            selectedStatus === status && styles.selectedFilterOptionText
                                        ]}>{status}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Priority</Text>
                            <View style={styles.filterOptions}>
                                {priorityOptions.map(priority => (
                                    <TouchableOpacity
                                        key={priority}
                                        style={[
                                            styles.filterOption,
                                            selectedPriority === priority && styles.selectedFilterOption
                                        ]}
                                        onPress={() => setSelectedPriority(priority)}
                                    >
                                        <Text style={[
                                            styles.filterOptionText,
                                            selectedPriority === priority && styles.selectedFilterOptionText
                                        ]}>{priority}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.filterSection}>
                            <Text style={styles.filterLabel}>Select Week</Text>
                            <TouchableOpacity style={styles.weekSelector} onPress={() => setShowCalendar(true)}>
                                <Text>{selectedWeek ? selectedWeek.label : 'Select a week...'}</Text>
                                <MaterialIcons name="calendar-today" size={20} color="#3b82f6" />
                            </TouchableOpacity>
                            {showCalendar && (
                                <Calendar
                                    onDayPress={handleWeekSelect}
                                    markingType={'period'}
                                    theme={{ calendarBackground: '#fff', selectedDayBackgroundColor: '#3b82f6', selectedDayTextColor: '#fff', todayTextColor: '#3b82f6', dayTextColor: '#2d4150', textDisabledColor: '#d9e1e8' }}
                                />
                            )}
                        </View>

                        <View style={styles.filterModalButtons}>
                            <TouchableOpacity style={[styles.modalButton, styles.clearButton]} onPress={clearFilters}>
                                <Text style={styles.buttonText}>Clear All</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.modalButton, styles.applyButton]} onPress={() => setFilterModalVisible(false)}>
                                <Text style={[styles.buttonText, { color: 'white' }]}>Apply</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};


const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9FAFB' },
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
    headerDropdownButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginRight: 10,
    },
    headerDropdownText: {
        color: "white",
        marginHorizontal: 5,
        fontSize: 14,
    },
    headerDropdownMenu: {
        position: "absolute",
        backgroundColor: "white",
        borderRadius: 8,
        paddingVertical: 6,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 10,
        zIndex: 9999,
    },
    detailLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 10,
        color: '#3b82f6'
    },
    detailText: {
        fontSize: 16,
        marginBottom: 10,
        color: '#333'
    },
    headerDropdownOption: {
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    headerDropdownOptionSelected: {
        backgroundColor: "#3b82f6",
    },
    headerDropdownOptionText: {
        fontSize: 14,
        color: "#333",
    },
    headerDropdownOptionTextSelected: {
        color: "white",
        fontWeight: "bold",
    },
    iconButton: {
        marginLeft: 15,
    },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 10, color: '#3b82f6' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 50 },
    emptyText: { fontSize: 18, color: '#666', marginTop: 15, textAlign: 'center' },
    emptyIcon: { marginBottom: 10 },
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
    modalContent: { width: '90%', backgroundColor: 'white', borderRadius: 10, padding: 20, maxHeight: '95%', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2 },
    modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#3b82f6' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, marginBottom: 15, backgroundColor: '#fff', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
    textArea: { height: 100, textAlignVertical: 'top' },
    dateInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
    pickerContainer: { marginBottom: 15 },
    pickerLabel: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
    dropdownHeader: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' },
    dropdown: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, backgroundColor: '#fff', marginTop: 5 },
    dropdownOption: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
    selectedDropdownOption: { backgroundColor: '#3b82f6' },
    dropdownOptionText: { fontSize: 16 },
    selectedDropdownOptionText: { color: 'white', fontWeight: 'bold' },
    shareOptions: { marginTop: 10 },
    shareInputArea: { width: '100%', marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between' },
    accessPicker: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 5, fontSize: 6 },
    shareButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, marginVertical: 10, borderWidth: 1, borderColor: '#2196F3', borderRadius: 5 },
    shareButtonText: { color: '#2196F3', marginLeft: 10, fontWeight: 'bold' },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    modalButton: { padding: 15, borderRadius: 10, width: '48%', alignItems: 'center' },
    cancelButton: { backgroundColor: '#E0E0E0', borderWidth: 1, borderColor: '#ccc' },
    submitButton: { backgroundColor: '#3b82f6' },
    filterSection: { marginBottom: 20 },
    filterLabel: { fontSize: 16, fontWeight: '600', marginBottom: 10, color: '#333' },
    filterOptions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    filterOption: { padding: 10, borderRadius: 5, borderWidth: 1, borderColor: '#ddd', marginBottom: 10, width: '48%', alignItems: 'center' },
    selectedFilterOption: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
    filterOptionText: { color: '#666' },
    selectedFilterOptionText: { color: 'white' },
    weekSelector: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff' },
    filterModalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
    clearButton: { backgroundColor: '#E0E0E0', borderWidth: 1, borderColor: '#ccc' },
    applyButton: { backgroundColor: '#3b82f6' },
    buttonText: { fontWeight: 'bold' },
    clearFiltersText: { color: '#3b82f6', marginTop: 10 },
    viewModalContent: {
  width: '90%',
  backgroundColor: 'white',
  borderRadius: 15,
  maxHeight: '80%',
  elevation: 10,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.2,
  overflow: 'hidden'
},
viewModalHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: 20,
  borderBottomWidth: 1,
  borderBottomColor: '#eee'
},
viewModalTitle: {
  fontSize: 22,
  fontWeight: 'bold',
  color: '#3b82f6'
},
viewModalBody: {
  padding: 20,
  maxHeight: '70%'
},
viewModalFooter: {
  padding: 15,
  borderTopWidth: 1,
  borderTopColor: '#eee',
  alignItems: 'center'
},
closeButton: {
  padding: 5
},
detailSection: {
  marginBottom: 20
},
detailRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 20
},
detailColumn: {
  width: '48%'
},
detailLabel: {
  fontSize: 16,
  fontWeight: 'bold',
  marginBottom: 8,
  color: '#3b82f6'
},
detailText: {
  fontSize: 16,
  color: '#333',
  lineHeight: 22
},
descriptionText: {
  backgroundColor: '#f9f9f9',
  padding: 12,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: '#eee'
},
dateContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  marginTop: 5
},
statusBadge: {
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 20,
  alignSelf: 'flex-start',
  marginTop: 5
},
priorityBadge: {
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 20,
  alignSelf: 'flex-start',
  marginTop: 5
},
editButton: {
  backgroundColor: '#3b82f6',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center'
},

selectionOptions: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  marginTop: 8,
},
selectionOption: {
  paddingVertical: 10,
  paddingHorizontal: 16,
  borderRadius: 20,
  marginBottom: 10,
  minWidth: '48%',
  alignItems: 'center',
  justifyContent: 'center',
  borderWidth: 1,
  borderColor: '#ddd',
},
selectedSelectionOption: {
  borderWidth: 2,
  borderColor: '#3b82f6',
  transform: [{ scale: 1.05 }],
},
selectionOptionText: {
  color: 'white',
  fontSize: 14,
  fontWeight: '600',
},
selectedSelectionOptionText: {
  fontWeight: 'bold',
},
});

export default Index;