# Session VS Jwt

```
npm install
npm run dev:session
npm run dev:jwt
```

```
open http://localhost:3000 - session
open http://localhost:3000 - jwt
```



### 1. Testing the Session App (Stateful)
*Runs on Port 3000. We will use `curl`'s built-in cookie engine (`-c` to save cookies, `-b` to read them) to simulate a web browser.*

**Step 1: Login (Get on the Guest List)**
```bash
curl -X POST http://localhost:3000/login -c cookies.txt
```
*Expected Output:* `{"message":"Logged in! You are on the Guest List."}`
*(Notice that a `cookies.txt` file was created on your machine storing the `sessionId`!)*

**Step 2: Access Dashboard (Check the Guest List)**
```bash
curl -X GET http://localhost:3000/dashboard -b cookies.txt
```
*Expected Output:* `{"message":"Welcome to the VIP section, Kofi!","food":"Expensive Wine & Extra Protein"}`

**Step 3: Logout (Instant Revocation)**
```bash
curl -X POST http://localhost:3000/logout -b cookies.txt -c cookies.txt
```
*Expected Output:* `Logged out instantly!`

**Step 4: Try Dashboard Again (Should Fail)**
```bash
curl -X GET http://localhost:3000/dashboard -b cookies.txt
```
*Expected Output:* `Who are you? (No Cookie)` *(Status: 401)*

---

### 2. Testing the JWT App (Stateless)
*Runs on Port 3001. Cookies aren't used here. We must manually grab the token and put it in the `Authorization` header.*

**Step 1: Login (Get your Wristband)**
```bash
curl -X POST http://localhost:3001/login
```
*Expected Output:* `{"message":"Logged in! Here is your Wristband.","token":"eyJhbGciOiJIUzI1NiJ9..."}`
*(Copy the long `token` string from this response for the next step).*

**Step 2: Access Dashboard (Show your Wristband)**
*Replace `<YOUR_TOKEN>` with the token you copied above.*
```bash
curl -X GET http://localhost:3001/dashboard \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```
*Expected Output:* `{"message":"Welcome to the VIP section, Amaka!","food":"Expensive Wine & Extra Protein"}`

**Step 3: Test a Fake/Tampered Wristband**
*Try changing just one letter of your token, or use a completely fake one.*
```bash
curl -X GET http://localhost:3001/dashboard \
  -H "Authorization: Bearer eyJhbFakeToken123"
```
*Expected Output:* `Fake or Expired Wristband!` *(Status: 401)*

**Step 4: Logout (The JWT Flaw)**
```bash
curl -X POST http://localhost:3001/logout
```
*Expected Output:* `You threw your wristband away. (But technically it's still valid until it expires!)`
