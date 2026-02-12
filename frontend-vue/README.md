# Forum Website - Vue Frontend

Frontend Vue.js cho ứng dụng Forum Website, kết nối với Spring Boot backend.

## Công nghệ sử dụng

- **Vue 3** - Progressive JavaScript framework
- **Vite** - Build tool và dev server nhanh
- **Vue Router** - Routing cho SPA
- **Pinia** - State management
- **Axios** - HTTP client
- **Bootstrap 5** - UI framework
- **Quill** - Rich text editor

## Cấu trúc thư mục

```
frontend-vue/
├── src/
│   ├── assets/          # Static assets (CSS, images)
│   ├── components/      # Vue components
│   │   ├── common/      # Common components (Toast, Loading, etc.)
│   │   └── layout/      # Layout components (Header, Footer)
│   ├── router/          # Vue Router configuration
│   ├── services/        # API services
│   │   ├── api/         # API endpoints
│   │   └── axios.js     # Axios configuration
│   ├── stores/          # Pinia stores
│   ├── views/           # Page components
│   │   ├── auth/        # Authentication pages
│   │   └── settings/    # Settings pages
│   ├── App.vue          # Root component
│   └── main.js          # Entry point
├── public/              # Public static files
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
└── package.json         # Dependencies
```

## Cài đặt

### Yêu cầu

- Node.js >= 16.x
- npm hoặc yarn

### Các bước cài đặt

1. Di chuyển vào thư mục frontend-vue:
```bash
cd forum_website/frontend-vue
```

2. Cài đặt dependencies:
```bash
npm install
```

3. Tạo file `.env` từ `.env.example`:
```bash
copy .env.example .env
```

4. Cấu hình biến môi trường trong file `.env`:
```
VITE_API_BASE_URL=http://localhost:8080
```

## Chạy ứng dụng

### Development mode

```bash
npm run dev
```

Ứng dụng sẽ chạy tại `http://localhost:5173`

Proxy được cấu hình tự động trong `vite.config.js` để chuyển tiếp các request `/api/*` đến Spring Boot backend tại `http://localhost:8080`.

### Build cho production

```bash
npm run build
```

Build sẽ tạo ra các file tĩnh trong thư mục `../src/main/resources/static/vue-dist`.

### Preview production build

```bash
npm run preview
```

## Tích hợp với Spring Boot

### Cách 1: Chạy độc lập (Development)

1. Chạy Spring Boot backend:
```bash
cd forum_website
mvn spring-boot:run
```

2. Chạy Vue frontend:
```bash
cd forum_website/frontend-vue
npm run dev
```

3. Truy cập:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:8080`

### Cách 2: Build và serve từ Spring Boot (Production)

1. Build Vue frontend:
```bash
cd forum_website/frontend-vue
npm run build
```

2. Các file build sẽ được copy vào `src/main/resources/static/vue-dist`

3. Cấu hình Spring Boot để serve Vue app:

Trong `SecurityConfig.java`, thêm:
```java
.requestMatchers("/vue-dist/**").permitAll()
```

4. Tạo controller để serve Vue app:

```java
@Controller
public class VueController {
    @GetMapping("/vue/**")
    public String vue() {
        return "forward:/vue-dist/index.html";
    }
}
```

5. Chạy Spring Boot:
```bash
mvn spring-boot:run
```

6. Truy cập Vue app tại: `http://localhost:8080/vue`

## API Endpoints

Frontend giao tiếp với các API endpoints sau:

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/logout` - Đăng xuất
- `GET /api/auth/me` - Lấy thông tin user hiện tại
- `POST /api/auth/forgot-password` - Quên mật khẩu
- `POST /api/auth/reset-password` - Đặt lại mật khẩu
- `PUT /api/auth/change-password` - Đổi mật khẩu

### Threads
- `GET /api/threads` - Lấy danh sách threads
- `GET /api/threads/:id` - Lấy chi tiết thread
- `POST /api/threads` - Tạo thread mới
- `PUT /api/threads/:id` - Cập nhật thread
- `DELETE /api/threads/:id` - Xóa thread

### Comments
- `GET /api/threads/:threadId/comments` - Lấy comments của thread
- `POST /api/comments` - Tạo comment mới
- `PUT /api/comments/:id` - Cập nhật comment
- `DELETE /api/comments/:id` - Xóa comment

### User
- `GET /api/user/profile` - Lấy thông tin profile
- `PUT /api/user/profile` - Cập nhật profile
- `POST /api/user/avatar` - Upload avatar
- `DELETE /api/user/avatar` - Xóa avatar

### Topics
- `GET /api/topics` - Lấy danh sách topics

## Tính năng

- ✅ Authentication (Login, Register, Forgot Password)
- ✅ Hiển thị danh sách threads theo topic
- ✅ Xem chi tiết thread và comments
- ✅ Tạo thread và comment (cần đăng nhập)
- ✅ Quản lý profile người dùng
- ✅ Đổi mật khẩu
- ✅ Toast notifications
- ✅ Loading states
- ✅ Responsive design
- ✅ JWT authentication với interceptors
- ✅ Protected routes

## Lưu ý

1. **CORS**: Đảm bảo Spring Boot backend cho phép CORS từ `http://localhost:5173`

2. **JWT Token**: Token được lưu trong localStorage với key `token`

3. **Axios Interceptors**: Tự động thêm Authorization header cho mọi request

4. **Error Handling**: Tất cả lỗi từ API đều được xử lý và hiển thị toast notification

5. **Navigation Guards**: Protected routes tự động redirect về login nếu chưa đăng nhập

## Scripts

- `npm run dev` - Chạy development server
- `npm run build` - Build cho production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code với ESLint

## Hỗ trợ

Nếu có vấn đề, vui lòng tạo issue hoặc liên hệ.


