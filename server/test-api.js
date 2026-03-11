// test-api.js
const testRegistration = async () => {
    try {
        const response = await fetch('http://localhost:5000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'John Doe',
                phone: '1234567890',
                dob: '1990-01-01',
                password: 'password123'
            })
        });
        const data = await response.json();
        console.log('Registration:', data);
    } catch (error) {
        console.error('Error:', error);
    }
};

const testLogin = async () => {
    try {
        const response = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone: '1234567890',
                password: 'password123'
            })
        });
        const data = await response.json();
        console.log('Login:', data);
    } catch (error) {
        console.error('Error:', error);
    }
};

const testChat = async () => {
    try {
        const response = await fetch('http://localhost:5000/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: 'Hello, how are you?'
            })
        });
        const data = await response.json();
        console.log('Chat:', data);
    } catch (error) {
        console.error('Error:', error);
    }
};

// Run tests
async function runTests() {
    console.log('Testing Registration...');
    await testRegistration();

    console.log('\nTesting Login...');
    await testLogin();

    console.log('\nTesting Chat...');
    await testChat();
}

runTests();