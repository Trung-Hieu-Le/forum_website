<template>
  <footer class="app-footer bg-light mt-5">
    <div class="container py-4">
      <div class="row">
        <div class="col-md-6">
          <h5>Forum Website</h5>
          <p class="text-muted">Nền tảng diễn đàn hiện đại và thân thiện</p>
        </div>
        <div class="col-md-3">
          <h6>Liên kết</h6>
          <ul class="list-unstyled">
            <li><router-link to="/">Trang chủ</router-link></li>
            <li><router-link to="/about">Giới thiệu</router-link></li>
            <li><router-link to="/contact">Liên hệ</router-link></li>
          </ul>
        </div>
        <div class="col-md-3">
          <h6>Hỗ trợ</h6>
          <ul class="list-unstyled">
            <li><a href="#">Trợ giúp</a></li>
            <li><a href="#">Điều khoản</a></li>
            <li><a href="#">Chính sách</a></li>
          </ul>
        </div>
      </div>
      <hr />
      <div class="text-center text-muted">
        <small>&copy; 2026 Forum Website. All rights reserved.</small>
      </div>
    </div>
  </footer>
</template>

<script setup>
</script>

<style scoped>
.app-footer {
  margin-top: auto;
}

.app-footer a {
  color: #6c757d;
  text-decoration: none;
  transition: color 0.3s;
}

.app-footer a:hover {
  color: #0d6efd;
}
</style>


