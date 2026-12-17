<template>
  <div class="login" @click="hideVerify" @keydown.esc="hideVerify">
    <StudioCover merchant />

    <main class="login-main">
      <div class="login-panel" @keyup.enter="submitLogin">
        <div class="login-head">
          <h2 class="login-title">商家登录</h2>
          <p class="login-subtitle">选择账号密码或绑定手机号完成登录</p>
        </div>

        <div class="seg-tabs" role="tablist" aria-label="登录方式">
          <button
            type="button"
            role="tab"
            class="seg-btn"
            :class="{ active: loginType === 'passwordLogin' }"
            :aria-selected="loginType === 'passwordLogin'"
            @click="switchLoginType('passwordLogin')"
          >
            账号登录
          </button>
          <button
            type="button"
            role="tab"
            class="seg-btn"
            :class="{ active: loginType === 'mobileLogin' }"
            :aria-selected="loginType === 'mobileLogin'"
            @click="switchLoginType('mobileLogin')"
          >
            手机登录
          </button>
        </div>

        <el-form
          v-show="loginType === 'passwordLogin'"
          ref="usernameLoginFormRef"
          :model="form"
          :rules="rules"
          label-position="top"
          hide-required-asterisk
          class="login-form"
          @submit.prevent="submitLogin"
        >
          <el-form-item label="店铺账号" prop="username">
            <el-input
              v-model="form.username"
              name="username"
              aria-label="店铺账号"
              size="large"
              clearable
              placeholder="请输入用户名"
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
              aria-label="登录密码"
              type="password"
              size="large"
              show-password
              placeholder="请输入密码"
              autocomplete="current-password"
            >
              <template #prefix>
                <el-icon aria-hidden="true"><Lock /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-form>

        <el-form
          v-show="loginType === 'mobileLogin'"
          ref="formSmsRef"
          :model="formSms"
          :rules="ruleInline"
          label-position="top"
          hide-required-asterisk
          class="login-form"
          @submit.prevent="submitLogin"
        >
          <el-form-item label="手机号" prop="mobile">
            <el-input
              v-model="formSms.mobile"
              name="mobile"
              type="tel"
              inputmode="tel"
              aria-label="手机号"
              autocomplete="tel"
              :spellcheck="false"
              size="large"
              maxlength="11"
              clearable
              placeholder="请输入11位手机号"
            >
              <template #prefix>
                <el-icon aria-hidden="true"><Iphone /></el-icon>
              </template>
            </el-input>
          </el-form-item>

          <el-form-item label="短信验证码" prop="code">
            <div class="code-field">
              <el-input
                v-model="formSms.code"
                name="code"
                inputmode="numeric"
                aria-label="短信验证码"
                autocomplete="one-time-code"
                :spellcheck="false"
                size="large"
                maxlength="6"
                placeholder="请输入短信验证码"
                class="code-input"
              >
                <template #prefix>
                  <el-icon aria-hidden="true"><Message /></el-icon>
                </template>
              </el-input>
              <el-button
                class="send-code-btn"
                link
                :disabled="!isMobileValid || time !== 60 || sendCodeLoading"
                :loading="sendCodeLoading"
                @click.stop="sendCode"
              >
                {{ codeButtonText }}
              </el-button>
            </div>
          </el-form-item>
        </el-form>

        <el-button
          class="login-btn"
          type="primary"
          size="large"
          :loading="loading"
          @click.stop.prevent="submitLogin"
        >
          <span v-if="!loading">登 录</span>
          <span v-else>登录中…</span>
        </el-button>
      </div>

      <Footer class="login-footer" />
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
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { User, Lock, Iphone, Message } from "@element-plus/icons-vue";
import * as RegExp from "@/utils/regular.js";
import { sendSms } from "@/api/common.js";
import { login, storeSmsLogin, userMsg } from "@/api/index";
import util from "@/libs/util.js";
import { setStore } from "@/libs/storage";
import { ElMessage } from "element-plus";
import { md5 } from "@/utils/md5.js";
import Footer from "@/views/main-components/footer";
import verify from "@/views/my-components/verify";
import Cookies from "js-cookie";
import { useAppStore } from "@/stores/app";
import { loadSiteSettings } from "@/composables/useSiteSettings";

const route = useRoute();
const router = useRouter();
const appStore = useAppStore();

const saveLogin = ref(true);
const sendCodeLoading = ref(false);
const loading = ref(false);
const verifyStatus = ref(false);
const smsCodeSent = ref(false);
const time = ref(60);
const loginType = ref("passwordLogin");

const form = reactive({
  username: "",
  password: "",
  mobile: "",
  code: "",
});
const formSms = reactive({
  mobile: "",
  code: "",
});

const rules = {
  username: [{ required: true, message: "账号不能为空", trigger: "blur" }],
  password: [{ required: true, message: "密码不能为空", trigger: "blur" }],
};
const ruleInline = {
  mobile: [
    { required: true, message: "请输入手机号码", trigger: "blur" },
    {
      pattern: RegExp.mobile,
      message: "请输入正确的手机号",
      trigger: "blur",
    },
  ],
  code: [{ required: true, message: "请输入手机验证码", trigger: "blur" }],
};

const codeMsg = ref("获取验证码");
let interval = null;

const usernameLoginFormRef = ref(null);
const formSmsRef = ref(null);
const verifyRef = ref(null);

const isMobileValid = computed(() => RegExp.mobile.test(formSms.mobile));

const codeButtonText = computed(() => {
  if (time.value !== 60) {
    return `${time.value}s 后重发`;
  }
  return codeMsg.value;
});

watch(
  () => formSms.mobile,
  () => {
    smsCodeSent.value = false;
    verifyStatus.value = false;
    formSms.code = "";
  }
);

window.localStorage.setItem("menuData", "");

function initSiteMetadata() {
  loadSiteSettings()
    .then((data) => {
      if (!data) return;
      const logo = data.storeSideLogo || data.domainLogo || "";
      const icon = data.storeSideIcon || data.domainIcon || "";
      const expirationTime = new Date().setHours(new Date().getHours() + 1);
      localStorage.setItem("seller_expiration_time", expirationTime);
      localStorage.setItem("sellersiteName", data.siteName || "");
      if (logo) localStorage.setItem("sellerlogoImg", logo);
      if (icon) localStorage.setItem("sellerIconImg", icon);
      localStorage.setItem("sellerCompanyName", data.companyName || "");
      localStorage.setItem("sellerCompanyUrl", data.companyUrl || "");
      if (data.siteName) window.document.title = `${data.siteName} - 商家后台`;
      setSiteIcon(icon);
    })
    .catch(() => {});
}

function switchLoginType(type) {
  loginType.value = type;
  hideVerify();
}

function hideVerify() {
  if (verifyRef.value) {
    verifyRef.value.show = false;
  }
}

function clearSmsTimer() {
  if (interval) {
    clearInterval(interval);
    interval = null;
  }
}

function afterLogin(res) {
  const accessToken = res.result.accessToken;
  setStore("accessToken", accessToken);
  setStore("refreshToken", res.result.refreshToken);

  userMsg()
    .then((infoRes) => {
      if (infoRes && infoRes.success && infoRes.result) {
        setStore("saveLogin", saveLogin.value);
        const profile = util.pickSellerProfile(infoRes.result);
        if (saveLogin.value) {
          Cookies.set("userInfoSeller", JSON.stringify(profile), {
            expires: 7,
          });
        } else {
          Cookies.set("userInfoSeller", JSON.stringify(profile));
        }

        util.initRouter();
        appStore.setAvatarPath(infoRes.result.storeLogo);

        const redirectRouter = route.query.redirect;
        router.push({
          path: redirectRouter || "/home",
        });
      } else {
        loading.value = false;
      }
    })
    .catch(() => {
      loading.value = false;
    });
}

function sendCode() {
  if (!isMobileValid.value) {
    ElMessage.warning("请输入正确的手机号");
    return;
  }
  if (!verifyStatus.value) {
    verifyRef.value?.init();
    return;
  }
  if (time.value === 60 && !sendCodeLoading.value) {
    sendCodeLoading.value = true;
    const params = {
      mobile: formSms.mobile,
      verificationEnums: "LOGIN",
    };
    sendSms(params)
      .then((res) => {
        sendCodeLoading.value = false;
        if (res && res.success) {
          smsCodeSent.value = true;
          ElMessage.success("验证码发送成功");
          clearSmsTimer();
          interval = setInterval(() => {
            time.value -= 1;
            if (time.value <= 0) {
              clearSmsTimer();
              time.value = 60;
              codeMsg.value = "重新发送";
              verifyStatus.value = false;
            }
          }, 1000);
        } else {
          verifyStatus.value = false;
          ElMessage.warning(res?.message || "验证码发送失败");
        }
      })
      .catch(() => {
        sendCodeLoading.value = false;
        verifyStatus.value = false;
      });
  }
}

function submitLogin() {
  if (loading.value) return;

  if (loginType.value === "passwordLogin") {
    usernameLoginFormRef.value?.validate((valid) => {
      if (valid) {
        verifyRef.value?.init();
      }
    });
  } else if (loginType.value === "mobileLogin") {
    formSmsRef.value?.validate((valid) => {
      if (!valid) return;
      if (!smsCodeSent.value) {
        ElMessage.warning("请先获取短信验证码");
        return;
      }
      loading.value = true;
      storeSmsLogin(formSms)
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
    });
  }
}

function verifyChange(con) {
  if (!con || !con.status) return;

  if (loginType.value === "passwordLogin") {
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
  } else {
    verifyStatus.value = true;
    sendCode();
  }

  hideVerify();
}

onMounted(() => {
  initSiteMetadata();
});

onBeforeUnmount(() => {
  clearSmsTimer();
});
</script>

<style lang="scss" scoped>
@import "../../../shared/styles/studio-login.scss";

.seg-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  border-radius: 11px;
  background: #f4f4f5;
  margin-bottom: 22px;
}

.seg-btn {
  appearance: none;
  border: none;
  background: transparent;
  height: 36px;
  border-radius: 8px;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 500;
  color: #64748b;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;

  &.active {
    background: #ffffff;
    color: #0f172a;
    font-weight: 600;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
  }
}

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
    background-color: #ffffff !important;
    border-radius: 12px;
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.14) inset !important;
    transition: box-shadow 0.18s ease;

    &:hover {
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.24) inset !important;
    }

    &.is-focus {
      box-shadow:
        0 0 0 1px var(--seller-accent) inset,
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
      caret-color: var(--seller-accent);
      transition: background-color 99999s ease-out;
    }
  }
}

.code-field {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;

  .code-input {
    width: 100%;

    :deep(.el-input__wrapper) {
      padding-right: 112px;
    }
  }

  .send-code-btn {
    position: absolute;
    right: 12px;
    z-index: 2;
    padding: 0 0 0 10px;
    height: 22px;
    border-left: 1px solid #e2e8f0;
    border-radius: 0;
    font-size: 13px;
    font-weight: 500;
    color: var(--seller-accent) !important;

    &.is-disabled {
      color: #94a3b8 !important;
    }
  }
}

.login-footer {
  width: 100%;
  margin-top: 24px;

  :deep(.foot),
  :deep(.company-link),
  :deep(.copyright p),
  :deep(a) {
    color: #64748b !important;
  }

  :deep(.information) {
    margin-bottom: 4px;
    gap: 6px 20px;
  }

}

.verify-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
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
