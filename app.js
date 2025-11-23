        class SocialMediaApp {
            constructor() {
                this.currentUser = null;
                this.users = JSON.parse(localStorage.getItem('socialConnectUsers')) || [];
                this.posts = JSON.parse(localStorage.getItem('socialConnectPosts')) || [];
                this.stories = JSON.parse(localStorage.getItem('socialConnectStories')) || [];
                this.contacts = JSON.parse(localStorage.getItem('socialConnectContacts')) || [];
                this.messages = JSON.parse(localStorage.getItem('socialConnectMessages')) || [];
                this.friendRequests = JSON.parse(localStorage.getItem('socialConnectFriendRequests')) || [];
                this.notifications = JSON.parse(localStorage.getItem('socialConnectNotifications')) || [];
                this.darkMode = localStorage.getItem('darkMode') === 'true';
                this.selectedFiles = [];
                this.tempProfilePic = null;
                this.tempStory = null;
                
                this.init();
            }

            init() {
                this.setupEventListeners();
                this.applyDarkMode();
                this.checkLoggedInUser();
                this.loadSampleData();
                this.renderPosts();
                this.renderStories();
                this.renderContacts();
                this.updateNotificationCounts();
            }

            setupEventListeners() {
                // Page navigation
                document.getElementById('create-account-btn').addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showPage('signup-page');
                });

                document.getElementById('already-have-account').addEventListener('click', (e) => {
                    e.preventDefault();
                    this.showPage('login-page');
                });

                // Form submissions
                document.getElementById('login-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleLogin();
                });

                document.getElementById('signup-form').addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleSignup();
                });

                // Logout
                document.getElementById('logout-button').addEventListener('click', (e) => {
                    e.preventDefault();
                    this.handleLogout();
                });

                // Dark mode toggle
                document.getElementById('dark-mode-toggle').addEventListener('click', () => {
                    this.toggleDarkMode();
                });

                // User menu toggle
                document.getElementById('user-profile-menu').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleUserMenu();
                });

                // Close user menu when clicking outside
                document.addEventListener('click', () => {
                    document.getElementById('user-menu').style.display = 'none';
                });

                // Profile picture upload
                document.getElementById('change-dp-btn').addEventListener('click', (e) => {
                    e.preventDefault();
                    this.openProfilePicModal();
                });

                document.getElementById('dp-upload-area').addEventListener('click', () => {
                    document.getElementById('dp-upload').click();
                });

                document.getElementById('dp-upload').addEventListener('change', (e) => {
                    this.handleProfilePicUpload(e.target.files[0]);
                });

                document.getElementById('save-dp').addEventListener('click', () => {
                    this.saveProfilePicture();
                });

                document.getElementById('cancel-dp-upload').addEventListener('click', () => {
                    this.closeModal('profile-pic-modal');
                });

                // Post photo upload
                document.getElementById('upload-photo-btn').addEventListener('click', () => {
                    this.openUploadModal();
                });

                document.getElementById('file-upload').addEventListener('change', (e) => {
                    this.handleFileUpload(e.target.files);
                });

                document.getElementById('submit-post').addEventListener('click', () => {
                    this.createPostWithMedia();
                });

                // Status update
                document.getElementById('update-status-btn').addEventListener('click', () => {
                    this.openStatusModal();
                });

                document.getElementById('save-status').addEventListener('click', () => {
                    this.updateStatus();
                });

                document.getElementById('cancel-status').addEventListener('click', () => {
                    this.closeModal('status-modal');
                });

                // Create story
                document.getElementById('create-story-btn').addEventListener('click', () => {
                    this.openStoryModal();
                });

                document.getElementById('story-upload-area').addEventListener('click', () => {
                    document.getElementById('story-upload').click();
                });

                document.getElementById('story-upload').addEventListener('change', (e) => {
                    this.handleStoryUpload(e.target.files[0]);
                });

                document.getElementById('save-story').addEventListener('click', () => {
                    this.saveStory();
                });

                document.getElementById('cancel-story').addEventListener('click', () => {
                    this.closeModal('story-modal');
                });

                // Create post from input
                document.getElementById('post-text-input').addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        const text = e.target.value.trim();
                        if (text) {
                            this.createTextPost(text);
                            e.target.value = '';
                        }
                    }
                });

                // Close modals
                document.querySelectorAll('.close-modal').forEach(closeBtn => {
                    closeBtn.addEventListener('click', (e) => {
                        const modal = e.target.closest('.modal');
                        if (modal) {
                            modal.style.display = 'none';
                        }
                    });
                });

                // Close modals when clicking outside
                window.addEventListener('click', (e) => {
                    if (e.target.classList.contains('modal')) {
                        e.target.style.display = 'none';
                        this.resetUploads();
                    }
                });

                // Drag and drop for profile picture
                const dpUploadArea = document.getElementById('dp-upload-area');
                dpUploadArea.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    dpUploadArea.style.borderColor = 'var(--primary)';
                    dpUploadArea.style.backgroundColor = 'var(--light-gray)';
                });

                dpUploadArea.addEventListener('dragleave', () => {
                    dpUploadArea.style.borderColor = 'var(--medium-gray)';
                    dpUploadArea.style.backgroundColor = 'transparent';
                });

                dpUploadArea.addEventListener('drop', (e) => {
                    e.preventDefault();
                    dpUploadArea.style.borderColor = 'var(--medium-gray)';
                    dpUploadArea.style.backgroundColor = 'transparent';
                    
                    const files = e.dataTransfer.files;
                    if (files.length > 0) {
                        this.handleProfilePicUpload(files[0]);
                    }
                });

                // Drag and drop for story
                const storyUploadArea = document.getElementById('story-upload-area');
                storyUploadArea.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    storyUploadArea.style.borderColor = 'var(--primary)';
                    storyUploadArea.style.backgroundColor = 'var(--light-gray)';
                });

                storyUploadArea.addEventListener('dragleave', () => {
                    storyUploadArea.style.borderColor = 'var(--medium-gray)';
                    storyUploadArea.style.backgroundColor = 'transparent';
                });

                storyUploadArea.addEventListener('drop', (e) => {
                    e.preventDefault();
                    storyUploadArea.style.borderColor = 'var(--medium-gray)';
                    storyUploadArea.style.backgroundColor = 'transparent';
                    
                    const files = e.dataTransfer.files;
                    if (files.length > 0) {
                        this.handleStoryUpload(files[0]);
                    }
                });

                // Post interactions (delegated)
                document.getElementById('posts-container').addEventListener('click', (e) => {
                    this.handlePostInteraction(e);
                });

                // Friend request actions
                document.querySelectorAll('.friend-request-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const request = e.target.closest('.friend-request');
                        if (e.target.classList.contains('accept-btn')) {
                            this.acceptFriendRequest(request);
                        } else {
                            this.declineFriendRequest(request);
                        }
                    });
                });

                // Notification panel
                document.getElementById('notification-icon').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleNotificationPanel();
                });

                // Close notification panel when clicking outside
                document.addEventListener('click', () => {
                    document.getElementById('notification-panel').style.display = 'none';
                });

                // Messaging
                document.getElementById('messages-icon').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleMessaging();
                });

                document.getElementById('close-messages').addEventListener('click', () => {
                    this.closeMessaging();
                });

                document.getElementById('send-message').addEventListener('click', () => {
                    this.sendMessage();
                });

                document.getElementById('message-input').addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.sendMessage();
                    }
                });
            }

            showPage(pageId) {
                document.querySelectorAll('.page').forEach(page => {
                    page.classList.remove('active-page');
                });
                document.getElementById(pageId).classList.add('active-page');
            }

            handleLogin() {
                const email = document.getElementById('login-email').value;
                const password = document.getElementById('login-password').value;
                
                if (!email || !password) {
                    this.showNotification("Please fill in all fields");
                    return;
                }

                // Show loading state
                const loginButton = document.getElementById('login-button');
                const originalText = loginButton.textContent;
                loginButton.innerHTML = '<div class="loading"></div>';

                // Simulate API call
                setTimeout(() => {
                    const user = this.users.find(u => u.email === email && u.password === password);
                    
                    if (user) {
                        this.currentUser = user;
                        localStorage.setItem('socialConnectCurrentUser', JSON.stringify(user));
                        this.showPage('app-page');
                        this.showNotification("Successfully logged in!");
                        this.updateUserInfo();
                    } else {
                        this.showNotification("Invalid email or password");
                    }
                    
                    loginButton.textContent = originalText;
                }, 1500);
            }

            handleSignup() {
                const firstName = document.getElementById('signup-firstname').value;
                const surname = document.getElementById('signup-surname').value;
                const email = document.getElementById('signup-email').value;
                const password = document.getElementById('signup-password').value;
                const dob = document.getElementById('signup-dob').value;
                const gender = document.querySelector('input[name="gender"]:checked')?.value;
                
                if (!firstName || !surname || !email || !password || !dob || !gender) {
                    this.showNotification("Please fill in all fields");
                    return;
                }

                // Check if user already exists
                if (this.users.find(u => u.email === email)) {
                    this.showNotification("User with this email already exists");
                    return;
                }

                // Show loading state
                const signupButton = document.getElementById('signup-button');
                const originalText = signupButton.textContent;
                signupButton.innerHTML = '<div class="loading"></div>';

                // Create new user
                setTimeout(() => {
                    const newUser = {
                        id: Date.now().toString(),
                        firstName,
                        surname,
                        email,
                        password,
                        dob,
                        gender,
                        avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
                        status: '🟢 Online',
                        joined: new Date().toISOString()
                    };

                    this.users.push(newUser);
                    this.currentUser = newUser;
                    
                    localStorage.setItem('socialConnectUsers', JSON.stringify(this.users));
                    localStorage.setItem('socialConnectCurrentUser', JSON.stringify(newUser));
                    
                    this.showPage('app-page');
                    this.showNotification("Account created successfully!");
                    this.updateUserInfo();
                    
                    signupButton.textContent = originalText;
                }, 1500);
            }

            handleLogout() {
                this.currentUser = null;
                localStorage.removeItem('socialConnectCurrentUser');
                this.showPage('login-page');
                this.showNotification("You have been logged out");
                
                // Hide user menu
                document.getElementById('user-menu').style.display = 'none';
            }

            checkLoggedInUser() {
                const savedUser = localStorage.getItem('socialConnectCurrentUser');
                if (savedUser) {
                    this.currentUser = JSON.parse(savedUser);
                    this.showPage('app-page');
                    this.updateUserInfo();
                }
            }

            toggleDarkMode() {
                this.darkMode = !this.darkMode;
                localStorage.setItem('darkMode', this.darkMode);
                this.applyDarkMode();
                
                const icon = document.getElementById('dark-mode-toggle');
                icon.classList.toggle('fa-moon', !this.darkMode);
                icon.classList.toggle('fa-sun', this.darkMode);
                
                this.showNotification(this.darkMode ? "Dark mode enabled" : "Light mode enabled");
            }

            applyDarkMode() {
                document.body.classList.toggle('dark-mode', this.darkMode);
            }

            toggleUserMenu() {
                const menu = document.getElementById('user-menu');
                menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
            }

            toggleNotificationPanel() {
                const panel = document.getElementById('notification-panel');
                panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
            }

            toggleMessaging() {
                const messaging = document.getElementById('messaging-container');
                messaging.style.display = messaging.style.display === 'flex' ? 'none' : 'flex';
            }

            closeMessaging() {
                document.getElementById('messaging-container').style.display = 'none';
            }

            updateUserInfo() {
                if (this.currentUser) {
                    // Update all user name elements
                    document.querySelectorAll('#user-name, #sidebar-user-name, #modal-user-name, #status-user-name').forEach(element => {
                        element.textContent = `${this.currentUser.firstName} ${this.currentUser.surname}`;
                    });

                    // Update all avatar elements
                    document.querySelectorAll('#user-avatar, #current-user-avatar, #sidebar-user-avatar, #modal-user-avatar, #status-user-avatar').forEach(img => {
                        img.src = this.currentUser.avatar;
                    });

                    // Update status
                    document.getElementById('user-status').textContent = this.currentUser.status || '🟢 Online';
                }
            }

            openModal(modalId) {
                document.getElementById(modalId).style.display = 'block';
            }

            closeModal(modalId) {
                document.getElementById(modalId).style.display = 'none';
                this.resetUploads();
            }

            openProfilePicModal() {
                this.openModal('profile-pic-modal');
                this.resetProfilePicPreview();
            }

            openUploadModal() {
                this.openModal('upload-modal');
                this.resetUploads();
                this.updateModalUserInfo();
            }

            openStatusModal() {
                this.openModal('status-modal');
                this.updateStatusModalUserInfo();
            }

            openStoryModal() {
                this.openModal('story-modal');
                this.resetStoryPreview();
            }

            updateModalUserInfo() {
                if (this.currentUser) {
                    document.getElementById('modal-user-avatar').src = this.currentUser.avatar;
                    document.getElementById('modal-user-name').textContent = `${this.currentUser.firstName} ${this.currentUser.surname}`;
                }
            }

            updateStatusModalUserInfo() {
                if (this.currentUser) {
                    document.getElementById('status-user-avatar').src = this.currentUser.avatar;
                    document.getElementById('status-user-name').textContent = `${this.currentUser.firstName} ${this.currentUser.surname}`;
                }
            }

            handleProfilePicUpload(file) {
                if (!file || !file.type.startsWith('image/')) {
                    this.showNotification('Please select a valid image file');
                    return;
                }

                if (file.size > 5 * 1024 * 1024) { // 5MB limit
                    this.showNotification('Image size should be less than 5MB');
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const previewArea = document.getElementById('dp-preview');
                    previewArea.innerHTML = `<img src="${e.target.result}" alt="Profile Preview">`;
                    previewArea.style.display = 'block';
                    
                    // Store the image data temporarily
                    this.tempProfilePic = e.target.result;
                };
                reader.readAsDataURL(file);
            }

            saveProfilePicture() {
                if (!this.tempProfilePic) {
                    this.showNotification('Please select a profile picture');
                    return;
                }

                // Update user profile
                this.currentUser.avatar = this.tempProfilePic;
                localStorage.setItem('socialConnectCurrentUser', JSON.stringify(this.currentUser));
                
                // Update in users array
                const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
                if (userIndex !== -1) {
                    this.users[userIndex] = this.currentUser;
                    localStorage.setItem('socialConnectUsers', JSON.stringify(this.users));
                }

                // Update all avatar images in the UI
                document.querySelectorAll('#user-avatar, #current-user-avatar, #sidebar-user-avatar, #modal-user-avatar, #status-user-avatar').forEach(img => {
                    img.src = this.currentUser.avatar;
                });

                this.closeModal('profile-pic-modal');
                this.showNotification('Profile picture updated successfully!');
                
                // Reset temporary storage
                this.tempProfilePic = null;
            }

            handleFileUpload(files) {
                if (!files || files.length === 0) return;

                const previewContainer = document.getElementById('upload-preview');
                previewContainer.innerHTML = '';
                previewContainer.style.display = 'block';
                this.selectedFiles = [];

                Array.from(files).forEach(file => {
                    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
                        this.showNotification('Please select only image or video files');
                        return;
                    }

                    if (file.size > 10 * 1024 * 1024) { // 10MB limit
                        this.showNotification(`File ${file.name} is too large (max 10MB)`);
                        return;
                    }

                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const fileElement = document.createElement('div');
                        fileElement.className = 'preview-image';
                        
                        if (file.type.startsWith('image/')) {
                            fileElement.innerHTML = `
                                <img src="${e.target.result}" alt="Preview">
                                <button class="remove-image" data-filename="${file.name}">&times;</button>
                            `;
                        } else {
                            fileElement.innerHTML = `
                                <video controls>
                                    <source src="${e.target.result}" type="${file.type}">
                                </video>
                                <button class="remove-image" data-filename="${file.name}">&times;</button>
                            `;
                        }

                        previewContainer.appendChild(fileElement);
                        
                        // Store file data
                        this.selectedFiles.push({
                            name: file.name,
                            type: file.type,
                            data: e.target.result
                        });

                        // Add remove functionality
                        fileElement.querySelector('.remove-image').addEventListener('click', (e) => {
                            e.stopPropagation();
                            this.removeFile(file.name);
                            fileElement.remove();
                            
                            if (previewContainer.children.length === 0) {
                                previewContainer.style.display = 'none';
                            }
                        });
                    };
                    reader.readAsDataURL(file);
                });
            }

            removeFile(filename) {
                this.selectedFiles = this.selectedFiles.filter(file => file.name !== filename);
            }

            createPostWithMedia() {
                const content = document.getElementById('post-content').value.trim();
                const privacy = document.getElementById('post-privacy').value;

                if (!content && this.selectedFiles.length === 0) {
                    this.showNotification('Please add some content or media to your post');
                    return;
                }

                const post = {
                    id: Date.now().toString(),
                    user: this.currentUser,
                    time: 'Just now',
                    text: content,
                    images: this.selectedFiles.filter(file => file.type.startsWith('image/')),
                    videos: this.selectedFiles.filter(file => file.type.startsWith('video/')),
                    likes: 0,
                    comments: [],
                    liked: false,
                    privacy: privacy
                };

                // Add post to the feed
                this.addPost(post);
                
                this.closeModal('upload-modal');
                this.resetUploads();
                this.showNotification('Post created successfully!');
            }

            updateStatus() {
                const status = document.getElementById('status-content').value.trim();
                const privacy = document.getElementById('status-privacy').value;

                if (!status) {
                    this.showNotification('Please enter your status');
                    return;
                }

                // Update user status
                this.currentUser.status = status;
                localStorage.setItem('socialConnectCurrentUser', JSON.stringify(this.currentUser));
                
                // Update in users array
                const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
                if (userIndex !== -1) {
                    this.users[userIndex] = this.currentUser;
                    localStorage.setItem('socialConnectUsers', JSON.stringify(this.users));
                }

                // Update status in UI
                document.getElementById('user-status').textContent = status;

                this.closeModal('status-modal');
                this.showNotification('Status updated successfully!');
            }

            handleStoryUpload(file) {
                if (!file || (!file.type.startsWith('image/') && !file.type.startsWith('video/'))) {
                    this.showNotification('Please select a valid image or video file');
                    return;
                }

                if (file.size > 10 * 1024 * 1024) { // 10MB limit
                    this.showNotification('File size should be less than 10MB');
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    const previewArea = document.getElementById('story-preview');
                    
                    if (file.type.startsWith('image/')) {
                        previewArea.innerHTML = `<img src="${e.target.result}" alt="Story Preview">`;
                    } else {
                        previewArea.innerHTML = `
                            <video controls>
                                <source src="${e.target.result}" type="${file.type}">
                            </video>
                        `;
                    }
                    
                    previewArea.style.display = 'block';
                    
                    // Store the file data temporarily
                    this.tempStory = {
                        data: e.target.result,
                        type: file.type
                    };
                };
                reader.readAsDataURL(file);
            }

            saveStory() {
                if (!this.tempStory) {
                    this.showNotification('Please select a photo or video for your story');
                    return;
                }

                const story = {
                    id: Date.now().toString(),
                    user: this.currentUser,
                    time: 'Just now',
                    ...this.tempStory
                };

                this.stories.unshift(story);
                this.saveStories();
                this.renderStories();
                
                this.closeModal('story-modal');
                this.showNotification('Story shared successfully!');
                
                // Reset temporary storage
                this.tempStory = null;
            }

            resetUploads() {
                this.selectedFiles = [];
                document.getElementById('upload-preview').innerHTML = '';
                document.getElementById('upload-preview').style.display = 'none';
                document.getElementById('post-content').value = '';
                document.getElementById('file-upload').value = '';
            }

            resetProfilePicPreview() {
                this.tempProfilePic = null;
                document.getElementById('dp-preview').innerHTML = '';
                document.getElementById('dp-preview').style.display = 'none';
                document.getElementById('dp-upload').value = '';
            }

            resetStoryPreview() {
                this.tempStory = null;
                document.getElementById('story-preview').innerHTML = '';
                document.getElementById('story-preview').style.display = 'none';
                document.getElementById('story-upload').value = '';
            }

            loadSampleData() {
                if (this.posts.length === 0) {
                    this.posts = [
                        {
                            id: '1',
                            user: {
                                firstName: 'Sarah',
                                surname: 'Johnson',
                                avatar: 'https://randomuser.me/api/portraits/women/32.jpg'
                            },
                            time: 'Yesterday at 3:45 PM',
                            text: 'Just returned from an amazing hiking trip! The views were absolutely breathtaking. 🏞️',
                            images: [],
                            videos: [],
                            likes: 245,
                            comments: [
                                { user: 'Michael Brown', text: 'Looks amazing! Where is this?', time: '22h' },
                                { user: 'Emma Wilson', text: 'Wow, I need to go there! 😍', time: '20h' }
                            ],
                            liked: false
                        },
                        {
                            id: '2',
                            user: {
                                firstName: 'Michael',
                                surname: 'Brown',
                                avatar: 'https://randomuser.me/api/portraits/men/44.jpg'
                            },
                            time: 'Today at 10:20 AM',
                            text: 'Just finished reading an incredible book! Highly recommend "The Midnight Library" by Matt Haig. Has anyone else read it?',
                            images: [],
                            videos: [],
                            likes: 89,
                            comments: [
                                { user: 'David Miller', text: 'Yes! One of my favorites from last year.', time: '8h' },
                                { user: 'Sarah Johnson', text: 'Adding it to my reading list! 📚', time: '5h' }
                            ],
                            liked: false
                        },
                        {
                            id: '3',
                            user: {
                                firstName: 'Emma',
                                surname: 'Wilson',
                                avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
                            },
                            time: '2 hrs ago',
                            text: 'So proud of my team for launching our new project today! Months of hard work finally paying off. 🚀',
                            images: [],
                            videos: [],
                            likes: 156,
                            comments: [
                                { user: 'John Doe', text: 'Congratulations! What an achievement!', time: '1h' },
                                { user: 'Michael Brown', text: 'Well done team! 🎉', time: '45m' }
                            ],
                            liked: true
                        }
                    ];
                    this.savePosts();
                }

                if (this.stories.length === 0) {
                    this.stories = [
                        {
                            id: '1',
                            user: {
                                firstName: 'Sarah',
                                surname: 'Johnson',
                                avatar: 'https://randomuser.me/api/portraits/women/32.jpg'
                            },
                            data: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
                            type: 'image/jpeg',
                            time: '2 hours ago'
                        },
                        {
                            id: '2',
                            user: {
                                firstName: 'Michael',
                                surname: 'Brown',
                                avatar: 'https://randomuser.me/api/portraits/men/44.jpg'
                            },
                            data: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
                            type: 'image/jpeg',
                            time: '5 hours ago'
                        }
                    ];
                    this.saveStories();
                }

                if (this.contacts.length === 0) {
                    this.contacts = [
                        {
                            id: '1',
                            firstName: 'Sarah',
                            surname: 'Johnson',
                            avatar: 'https://randomuser.me/api/portraits/women/32.jpg',
                            online: true
                        },
                        {
                            id: '2',
                            firstName: 'Michael',
                            surname: 'Brown',
                            avatar: 'https://randomuser.me/api/portraits/men/44.jpg',
                            online: true
                        },
                        {
                            id: '3',
                            firstName: 'Emma',
                            surname: 'Wilson',
                            avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
                            online: false
                        },
                        {
                            id: '4',
                            firstName: 'David',
                            surname: 'Miller',
                            avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
                            online: true
                        }
                    ];
                    this.saveContacts();
                }

                if (this.friendRequests.length === 0) {
                    this.friendRequests = [
                        {
                            id: '1',
                            user: {
                                firstName: 'Sarah',
                                surname: 'Johnson',
                                avatar: 'https://randomuser.me/api/portraits/women/32.jpg'
                            },
                            mutualFriends: 5
                        },
                        {
                            id: '2',
                            user: {
                                firstName: 'David',
                                surname: 'Miller',
                                avatar: 'https://randomuser.me/api/portraits/men/22.jpg'
                            },
                            mutualFriends: 2
                        }
                    ];
                    this.saveFriendRequests();
                }

                if (this.notifications.length === 0) {
                    this.notifications = [
                        {
                            id: '1',
                            type: 'friend_request',
                            user: {
                                firstName: 'Sarah',
                                surname: 'Johnson',
                                avatar: 'https://randomuser.me/api/portraits/women/32.jpg'
                            },
                            time: '5 minutes ago'
                        },
                        {
                            id: '2',
                            type: 'like',
                            user: {
                                firstName: 'Michael',
                                surname: 'Brown',
                                avatar: 'https://randomuser.me/api/portraits/men/44.jpg'
                            },
                            time: '1 hour ago'
                        },
                        {
                            id: '3',
                            type: 'comment',
                            user: {
                                firstName: 'Emma',
                                surname: 'Wilson',
                                avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
                            },
                            time: '3 hours ago'
                        }
                    ];
                    this.saveNotifications();
                }
            }

            renderPosts() {
                const container = document.getElementById('posts-container');
                container.innerHTML = '';

                this.posts.forEach(post => {
                    const postElement = this.createPostElement(post);
                    container.appendChild(postElement);
                });
            }

            createPostElement(post) {
                const postEl = document.createElement('div');
                postEl.className = 'post';
                postEl.innerHTML = `
                    <div class="post-header">
                        <img src="${post.user.avatar}" alt="${post.user.firstName} ${post.user.surname}">
                        <div class="post-user-info">
                            <h4>${post.user.firstName} ${post.user.surname}</h4>
                            <p>${post.time} · <i class="fas fa-globe-americas"></i></p>
                        </div>
                    </div>
                    <div class="post-content">
                        <p class="post-text">${post.text}</p>
                        ${post.images.map(img => `
                            <img class="post-image" src="${img.data}" alt="Post image">
                        `).join('')}
                        ${post.videos.map(vid => `
                            <video class="post-image" controls>
                                <source src="${vid.data}" type="${vid.type}">
                            </video>
                        `).join('')}
                    </div>
                    <div class="post-stats">
                        <div><i class="fas fa-thumbs-up"></i> ${post.likes}</div>
                        <div>${post.comments.length} comments</div>
                    </div>
                    <div class="post-actions-buttons">
                        <div class="post-action-button ${post.liked ? 'active' : ''}" data-post-id="${post.id}" data-action="like">
                            <i class="fas fa-thumbs-up"></i>
                            <span>${post.liked ? 'Liked' : 'Like'}</span>
                        </div>
                        <div class="post-action-button" data-post-id="${post.id}" data-action="comment">
                            <i class="fas fa-comment"></i>
                            <span>Comment</span>
                        </div>
                        <div class="post-action-button" data-post-id="${post.id}" data-action="share">
                            <i class="fas fa-share"></i>
                            <span>Share</span>
                        </div>
                    </div>
                    <div class="comments-section" id="comments-${post.id}">
                        ${post.comments.map(comment => `
                            <div class="comment">
                                <img src="${this.getUserAvatar(comment.user)}" alt="${comment.user}">
                                <div class="comment-content">
                                    <div class="comment-header">
                                        <span class="comment-author">${comment.user}</span>
                                        <span class="comment-time">${comment.time}</span>
                                    </div>
                                    <p class="comment-text">${comment.text}</p>
                                </div>
                            </div>
                        `).join('')}
                        <div class="add-comment">
                            <img src="${this.currentUser?.avatar || 'https://randomuser.me/api/portraits/men/32.jpg'}" alt="You">
                            <input type="text" placeholder="Write a comment..." data-post-id="${post.id}">
                            <button data-post-id="${post.id}">Post</button>
                        </div>
                    </div>
                `;
                return postEl;
            }

            renderStories() {
                const container = document.querySelector('.stories');
                // Clear existing stories except the create story button
                const createStoryBtn = container.querySelector('.create-story');
                container.innerHTML = '';
                container.appendChild(createStoryBtn);

                this.stories.forEach(story => {
                    const storyElement = this.createStoryElement(story);
                    container.appendChild(storyElement);
                });
            }

            createStoryElement(story) {
                const storyEl = document.createElement('div');
                storyEl.className = 'story';
                
                if (story.type.startsWith('image/')) {
                    storyEl.innerHTML = `
                        <img src="${story.data}" alt="Story">
                        <img class="story-user" src="${story.user.avatar}" alt="${story.user.firstName}">
                        <span class="story-title">${story.user.firstName}</span>
                    `;
                } else {
                    storyEl.innerHTML = `
                        <video>
                            <source src="${story.data}" type="${story.type}">
                        </video>
                        <img class="story-user" src="${story.user.avatar}" alt="${story.user.firstName}">
                        <span class="story-title">${story.user.firstName}</span>
                    `;
                }
                
                return storyEl;
            }

            renderContacts() {
                const container = document.querySelector('.right-sidebar .sidebar:last-child');
                const contactsHeader = container.querySelector('.contacts-header');
                
                // Clear existing contacts
                const existingContacts = container.querySelectorAll('.contact');
                existingContacts.forEach(contact => contact.remove());

                this.contacts.forEach(contact => {
                    const contactElement = this.createContactElement(contact);
                    container.insertBefore(contactElement, container.querySelector('.contact-controls').parentNode.nextSibling);
                });
            }

            createContactElement(contact) {
                const contactEl = document.createElement('div');
                contactEl.className = 'contact';
                contactEl.setAttribute('data-user', contact.id);
                contactEl.innerHTML = `
                    <div class="contact-avatar">
                        <img src="${contact.avatar}" alt="${contact.firstName}">
                        ${contact.online ? '<div class="online-indicator"></div>' : ''}
                    </div>
                    <span>${contact.firstName} ${contact.surname}</span>
                `;
                return contactEl;
            }

            handlePostInteraction(e) {
                const postActionButton = e.target.closest('.post-action-button');
                if (postActionButton) {
                    const postId = postActionButton.getAttribute('data-post-id');
                    const action = postActionButton.getAttribute('data-action');
                    
                    if (action === 'like') {
                        this.toggleLike(postId, postActionButton);
                    } else if (action === 'comment') {
                        this.toggleComments(postId);
                    } else if (action === 'share') {
                        this.showNotification("Post shared!");
                    }
                }
                
                // Comment submission
                const commentButton = e.target.closest('.add-comment button');
                if (commentButton) {
                    const postId = commentButton.getAttribute('data-post-id');
                    const commentInput = document.querySelector(`.add-comment input[data-post-id="${postId}"]`);
                    const commentText = commentInput.value.trim();
                    
                    if (commentText) {
                        this.addComment(postId, commentText);
                        commentInput.value = '';
                    }
                }
            }

            toggleLike(postId, button) {
                const post = this.posts.find(p => p.id === postId);
                if (post) {
                    post.liked = !post.liked;
                    post.likes += post.liked ? 1 : -1;
                    
                    button.classList.toggle('active', post.liked);
                    button.querySelector('span').textContent = post.liked ? 'Liked' : 'Like';
                    
                    // Update likes count
                    const postElement = button.closest('.post');
                    const likesCount = postElement.querySelector('.post-stats div:first-child');
                    likesCount.innerHTML = `<i class="fas fa-thumbs-up"></i> ${post.likes}`;
                    
                    this.savePosts();
                    this.showNotification(post.liked ? "Post liked!" : "Post unliked");
                }
            }

            toggleComments(postId) {
                const commentsSection = document.getElementById(`comments-${postId}`);
                if (commentsSection) {
                    commentsSection.style.display = commentsSection.style.display === 'block' ? 'none' : 'block';
                }
            }

            addComment(postId, text) {
                const post = this.posts.find(p => p.id === postId);
                if (post) {
                    const newComment = {
                        user: `${this.currentUser.firstName} ${this.currentUser.surname}`,
                        text: text,
                        time: "Just now"
                    };
                    
                    post.comments.push(newComment);
                    
                    // Update UI
                    const commentsSection = document.getElementById(`comments-${postId}`);
                    const addCommentDiv = commentsSection.querySelector('.add-comment');
                    
                    const commentElement = document.createElement('div');
                    commentElement.className = 'comment';
                    commentElement.innerHTML = `
                        <img src="${this.currentUser.avatar}" alt="${this.currentUser.firstName}">
                        <div class="comment-content">
                            <div class="comment-header">
                                <span class="comment-author">${this.currentUser.firstName} ${this.currentUser.surname}</span>
                                <span class="comment-time">Just now</span>
                            </div>
                            <p class="comment-text">${text}</p>
                        </div>
                    `;
                    
                    commentsSection.insertBefore(commentElement, addCommentDiv);
                    
                    // Update comments count
                    const postElement = commentsSection.closest('.post');
                    const commentsCount = postElement.querySelector('.post-stats div:last-child');
                    commentsCount.textContent = `${post.comments.length} comments`;
                    
                    this.savePosts();
                    this.showNotification("Comment added!");
                }
            }

            createTextPost(text) {
                const post = {
                    id: Date.now().toString(),
                    user: this.currentUser,
                    time: 'Just now',
                    text: text,
                    images: [],
                    videos: [],
                    likes: 0,
                    comments: [],
                    liked: false,
                    privacy: 'public'
                };

                this.addPost(post);
                this.showNotification('Post created successfully!');
            }

            addPost(post) {
                this.posts.unshift(post);
                this.savePosts();
                this.renderPosts();
            }

            acceptFriendRequest(request) {
                const requestId = request.querySelector('.friend-request-avatar').src.split('/').pop();
                this.friendRequests = this.friendRequests.filter(req => 
                    req.user.avatar !== `https://randomuser.me/api/portraits/${requestId}`
                );
                this.saveFriendRequests();
                request.remove();
                this.showNotification("Friend request accepted!");
                this.updateNotificationCounts();
            }

            declineFriendRequest(request) {
                const requestId = request.querySelector('.friend-request-avatar').src.split('/').pop();
                this.friendRequests = this.friendRequests.filter(req => 
                    req.user.avatar !== `https://randomuser.me/api/portraits/${requestId}`
                );
                this.saveFriendRequests();
                request.remove();
                this.showNotification("Friend request declined");
                this.updateNotificationCounts();
            }

            sendMessage() {
                const messageInput = document.getElementById('message-input');
                const messageText = messageInput.value.trim();
                
                if (!messageText) return;
                
                const messagingBody = document.getElementById('messaging-body');
                const messageElement = document.createElement('div');
                messageElement.className = 'message own';
                messageElement.innerHTML = `
                    <img src="${this.currentUser.avatar}" alt="You" class="message-avatar">
                    <div class="message-content">
                        <p>${messageText}</p>
                        <div class="message-time">Just now</div>
                    </div>
                `;
                
                messagingBody.appendChild(messageElement);
                messageInput.value = '';
                
                // Scroll to bottom
                messagingBody.scrollTop = messagingBody.scrollHeight;
                
                // Save message
                this.messages.push({
                    id: Date.now().toString(),
                    user: this.currentUser,
                    text: messageText,
                    time: 'Just now',
                    own: true
                });
                this.saveMessages();
            }

            updateNotificationCounts() {
                const notificationCount = document.getElementById('notification-count');
                const messageCount = document.getElementById('message-count');
                
                notificationCount.textContent = this.notifications.length;
                messageCount.textContent = this.messages.filter(m => !m.own).length;
            }

            getUserAvatar(userName) {
                const contact = this.contacts.find(c => 
                    `${c.firstName} ${c.surname}` === userName
                );
                return contact ? contact.avatar : 'https://randomuser.me/api/portraits/men/32.jpg';
            }

            savePosts() {
                localStorage.setItem('socialConnectPosts', JSON.stringify(this.posts));
            }

            saveStories() {
                localStorage.setItem('socialConnectStories', JSON.stringify(this.stories));
            }

            saveContacts() {
                localStorage.setItem('socialConnectContacts', JSON.stringify(this.contacts));
            }

            saveMessages() {
                localStorage.setItem('socialConnectMessages', JSON.stringify(this.messages));
            }

            saveFriendRequests() {
                localStorage.setItem('socialConnectFriendRequests', JSON.stringify(this.friendRequests));
            }

            saveNotifications() {
                localStorage.setItem('socialConnectNotifications', JSON.stringify(this.notifications));
            }

            showNotification(message) {
                const notification = document.getElementById('notification');
                const notificationText = document.getElementById('notification-text');
                
                notificationText.textContent = message;
                notification.classList.add('show');
                
                setTimeout(() => {
                    notification.classList.remove('show');
                }, 3000);
            }
        }

        // Initialize the application
        const app = new SocialMediaApp();