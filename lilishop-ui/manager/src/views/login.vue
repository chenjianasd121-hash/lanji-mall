<template>
  <div class="login" @click="hideVerify" @keydown.esc="hideVerify">
    <StudioCover :logo="domainLogo" :name="siteName" />

    <main class="login-main">
      <div class="login-panel" @keyup.enter="submitLogin">
          <div class="login-intro">
            <h1 class="login-title">运营后台登录</h1>
            <p class="login-subtitle">输入管理员账号与密码</p>
          </div>

          <el-form
            ref="usernameLoginFormRef"
            :model="form"
            :rules="rules"
            label-position="top"
            hide-required-asterisk
            class="login-form"
            @submit.prevent="submitLogin"
          >
            <el-form-item label="管理员账号" prop="username">
              <el-input
                v-model="form.username"
                name="username"
                size="large"
                clearable
                aria-label="管理员账号"
                placeholder="请输入管理员账号"
                autocomplete="username"
                :spellcheck="false"
              >
                <template #prefix>
                  <el-icon aria-hidden="true"><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="登录密码" prop="password">
              <el-input
                v-model="form.password"
                name="password"
                type="password"
                size="large"
                show-password
                aria-label="登录密码"
                placeholder="请输入登录密码"
                autocomplete="current-password"
              >
                <template #prefix>
                  <el-icon aria-hidden="true"><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>

            <el-button
              class="login-btn"
              type="primary"
              size="large"
              native-type="submit"
              :loading="loading"
              @click.stop.prevent="submitLogin"
            >
              <span v-if="!loading">{{ $t("login") }}</span>
              <span v-else>{{ $t("logining") }}</span>
            </el-button>
          </el-form>
      </div>
      <footer class="login-footer">Copyright © {{ year }} {{ copyrightOwner }}</footer>
    </main>

    <div
      v-if="verifyRef?.show"
      class="verify-backdrop"
      aria-hidden="true"
      @click="hideVerify"
    />
    <verify
      ref="verifyRef"
      class="verify-con"
      verifyType="LOGIN"
      @change="verifyChange"
    />
  </div>
</template>

<script setup>
import { setSiteIcon } from "../../../shared/brand/site.mjs";
import StudioCover from "../../../shared/components/StudioCover.vue";
import { onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { User, Lock } from "@element-plus/icons-vue";
import { login, userInfo } from "@/api/index";
import Cookies from "js-cookie";
import util from "@/libs/util.js";
import verify from "@/components/verify";
import { setStore } from "@/libs/storage";
import { md5 } from "@/utils/md5.js";
import { useAppStore } from "@/stores/app";
import { loadSiteSettings, useSiteSettings } from "@/composables/useSiteSettings";

const router = useRouter();
const appStore = useAppStore();

const year = ref(new Date().getFullYear());
const { siteName, copyrightOwner } = useSiteSettings();
const domainLogo = ref("");
const loading = ref(false);

const form = reactive({
  username: "",
  password: "",
  mobile: "",
  code: "",
});
const rules = {
  username: [{ required: true, message: "账号不能为空", trigger: "blur" }],
  password: [{ required: true, message: "密码不能为空", trigger: "blur" }],
};

const usernameLoginFormRef = ref(null);
const verifyRef = ref(null);

function initSiteMetadata() {
  loadSiteSettings().then((data) => {
    if (!data) return;
    const { domainLogo: logo, domainIcon, siteName: name, website } = data;
    domainLogo.value = logo || "";
    const expirationTime = new Date().setHours(new Date().getHours() + 1);
    localStorage.setItem("icontitle_expiration_time", expirationTime);
    localStorage.setItem("icon", logo || "");
    localStorage.setItem("domainIcon", domainIcon || "");
    localStorage.setItem("title", name || "");
    localStorage.setItem("website", website || "");
    setSiteIcon(domainIcon || logo);
    if (name) {
      window.document.title = `${name} - 运营后台`;
    }
  });
}

function hideVerify() {
  if (verifyRef.value) {
    verifyRef.value.show = false;
  }
}

function afterLogin(res) {
  const accessToken = res.result.accessToken;
  const refreshToken = res.result.refreshToken;
  setStore("accessToken", accessToken);
  setStore("refreshToken", refreshToken);
  userInfo()
    .then((infoRes) => {
      if (infoRes && infoRes.success && infoRes.result) {
        Cookies.set("userInfoManager", JSON.stringify(infoRes.result));
        appStore.setAvatarPath(infoRes.result.avatar);
        util.initRouter();
        appStore.setOpenedList();
        appStore.initCachePage();
        router.push({ name: "home_index" });
      } else {
        loading.value = false;
      }
    })
    .catch(() => {
      loading.value = false;
    });
}

function submitLogin() {
  if (loading.value) return;
  usernameLoginFormRef.value?.validate((valid) => {
    if (valid) {
      verifyRef.value?.init();
    }
  });
}

function verifyChange(con) {
  if (!con || !con.status) return;
  loading.value = true;
  const fd = new FormData();
  fd.append("username", form.username.trim());
  fd.append("password", md5(form.password));
  login(fd)
    .then((res) => {
      if (res && res.success) {
        afterLogin(res);
      } else {
        loading.value = false;
      }
    })
    .catch(() => {
      loading.value = false;
    });
  hideVerify();
}

onMounted(() => {
  initSiteMetadata();
});
</script>

<style lang="scss" scoped>
@import "../../../shared/styles/studio-login.scss";

.login-form {
  :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  :deep(.el-form-item__label) {
    padding-bottom: 7px;
    font-size: 13px;
    font-weight: 500;
    color: #334155;
    line-height: 1.4;
  }

  :deep(.el-input__wrapper) {
    height: 46px;
    padding: 0 14px;
    background-color: rgba(255, 255, 255, 0.92) !important;
    border-radius: 12px;
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.12) inset !important;
    transition: box-shadow 0.18s ease, background-color 0.18s ease;

    &:hover {
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.22) inset !important;
    }

    &.is-focus {
      background-color: #ffffff !important;
      box-shadow:
        0 0 0 1px #202226 inset,
        0 0 0 4px var(--focus-ring) !important;
    }
  }

  :deep(.el-form-item.is-error .el-input__wrapper) {
    box-shadow:
      0 0 0 1px #dc2626 inset,
      0 0 0 3px rgba(220, 38, 38, 0.12) !important;
  }

  :deep(.el-input__prefix) {
    color: #94a3b8;
  }

  :deep(.el-input__inner) {
    font-size: 14px;
    color: #0f172a;
    background-color: transparent !important;

    &:-webkit-autofill,
    &:-webkit-autofill:hover,
    &:-webkit-autofill:focus,
    &:-webkit-autofill:active {
      -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
      box-shadow: 0 0 0 1000px #ffffff inset !important;
      -webkit-text-fill-color: #0f172a !important;
      caret-color: #202226;
      transition: background-color 99999s ease-out;
    }
  }
}

.verify-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.36);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 99;
}

.verify-con {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 100;
  padding: 14px !important;
  border-radius: 14px !important;
  border: 1px solid rgba(255, 255, 255, 0.92) !important;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24) !important;
}

</style>
