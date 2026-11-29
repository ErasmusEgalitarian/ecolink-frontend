import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { api, AUTH_ROUTES, isApiConnectionError } from "../config/api";
import AuthScreenShell from "../components/auth/AuthScreenShell";
import AuthTextField from "../components/auth/AuthTextField";
import VerificationCodeCard from "../components/auth/VerificationCodeCard";
import ConnectionErrorCard from "../components/ConnectionErrorCard";
import { authColors } from "../theme/authTheme";
import { styles } from "../styles/screens/RegistrationScreen.styles";
import { persistAuthSession } from "../utils/authSession";
import { formatCpf, formatPhone, stripDigits } from "../utils/brazilianInputMasks";
import { formatRetryAfter } from "../utils/formatRetryAfter";

const UNB_ALUNO_EMAIL_REGEX = /^[a-z0-9._%+-]+@aluno\.unb\.br$/;
// Celular brasileiro: DDD (2 dígitos) + 9 + 8 dígitos
const MOBILE_PHONE_REGEX = /^\d{2}9\d{8}$/;

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#._-]).+$/;
const PASSWORD_REQUIREMENTS = [
  {
    key: "minLength",
    labelKey: "Register.passwordRequirementMinLength",
    isMet: (value) => value.length >= 8,
  },
  {
    key: "maxLength",
    labelKey: "Register.passwordRequirementMaxLength",
    isMet: (value) => value.length <= 24,
  },
  {
    key: "lowercase",
    labelKey: "Register.passwordRequirementLowercase",
    isMet: (value) => /[a-z]/.test(value),
  },
  {
    key: "uppercase",
    labelKey: "Register.passwordRequirementUppercase",
    isMet: (value) => /[A-Z]/.test(value),
  },
  {
    key: "number",
    labelKey: "Register.passwordRequirementNumber",
    isMet: (value) => /\d/.test(value),
  },
  {
    key: "special",
    labelKey: "Register.passwordRequirementSpecial",
    isMet: (value) => /[@$!%*?&#._-]/.test(value),
  },
];

const RegistrationScreen = ({ navigation, onLogin }) => {
  const { t } = useTranslation();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [cpf, setCpf] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [verificationNotice, setVerificationNotice] = useState("");
  const [connectionError, setConnectionError] = useState(false);

  // Estados de foco para cada campo
  const [usernameFocused, setUsernameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [cpfFocused, setCpfFocused] = useState(false);
  const [addressFocused, setAddressFocused] = useState(false);

  // Estados de erro para cada campo
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [cpfError, setCpfError] = useState("");
  const [addressError, setAddressError] = useState("");
  const [formError, setFormError] = useState("");

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const isUnbAlunoEmail = (email) =>
    UNB_ALUNO_EMAIL_REGEX.test(email.trim().toLowerCase());

  const getMissingPasswordRequirements = (value) =>
    PASSWORD_REQUIREMENTS.filter((requirement) => !requirement.isMet(value));

  const handleEmailBlur = () => {
    setEmailFocused(false);

    if (email.trim() && !validateEmail(email)) {
      setEmailError(t("Register.emailInvalid"));
    } else if (email.trim() && !isUnbAlunoEmail(email)) {
      setEmailError(t("Register.emailDomain"));
    }
  };

  const validatePhone = (phone) => MOBILE_PHONE_REGEX.test(stripDigits(phone));

  const validateCpf = (cpfValue) => {
    const digits = cpfValue.replace(/\D/g, "");
    if (!/^\d{11}$/.test(digits)) return false;
    if (/^(\d)\1{10}$/.test(digits)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(digits.charAt(i), 10) * (10 - i);
    }
    let checkDigit = 11 - (sum % 11);
    if (checkDigit >= 10) checkDigit = 0;
    if (checkDigit !== parseInt(digits.charAt(9), 10)) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(digits.charAt(i), 10) * (11 - i);
    }
    checkDigit = 11 - (sum % 11);
    if (checkDigit >= 10) checkDigit = 0;

    return checkDigit === parseInt(digits.charAt(10), 10);
  };

  const applyServerErrors = (errors = []) => {
    let handled = false;

    const getFieldErrorMessage = (field, message = "") => {
      const normalizedMessage = message.toLowerCase();

      if (field === "username") {
        return t("Register.usernameInvalid");
      }

      if (field === "email") {
        return normalizedMessage.includes("@aluno.unb.br")
          ? t("Register.emailDomain")
          : t("Register.emailInvalid");
      }

      if (field === "password") {
        if (normalizedMessage.includes("at most")) {
          return t("Register.passwordTooLong");
        }

        if (normalizedMessage.includes("at least")) {
          return t("Register.passwordTooShort");
        }

        return t("Register.passwordInvalid");
      }

      if (field === "phone") {
        return t("Register.phoneInvalid");
      }

      if (field === "cpf") {
        return normalizedMessage.includes("already registered")
          ? t("Register.cpfExists")
          : t("Register.cpfInvalid");
      }

      if (field === "address") {
        return t("Register.addressTooShort");
      }

      return t("Register.errorMessage");
    };

    errors.forEach(({ field, message }) => {
      if (field === "username") {
        setUsernameError(getFieldErrorMessage(field, message));
        handled = true;
      }
      if (field === "email") {
        setEmailError(getFieldErrorMessage(field, message));
        handled = true;
      }
      if (field === "password") {
        setPasswordError(getFieldErrorMessage(field, message));
        handled = true;
      }
      if (field === "phone") {
        setPhoneError(getFieldErrorMessage(field, message));
        handled = true;
      }
      if (field === "cpf") {
        setCpfError(getFieldErrorMessage(field, message));
        handled = true;
      }
      if (field === "address") {
        setAddressError(getFieldErrorMessage(field, message));
        handled = true;
      }
    });

    return handled;
  };

  const getRateLimitMessage = (retryAfter) => {
    const time = formatRetryAfter(retryAfter, t);
    return time
      ? t("Register.tooManyAttemptsWithTime", { time })
      : t("Register.tooManyAttempts");
  };

  const validateForm = () => {
    let isValid = true;

    // Limpar erros anteriores
    setUsernameError("");
    setEmailError("");
    setPasswordError("");
    setPhoneError("");
    setCpfError("");
    setAddressError("");
    setFormError("");

    // Validar nome
    if (!username.trim()) {
      setUsernameError(t("Register.usernameRequired"));
      isValid = false;
    } else if (username.trim().length < 3) {
      setUsernameError(t("Register.usernameTooShort"));
      isValid = false;
    }

    // Validar email
    if (!email.trim()) {
      setEmailError(t("Register.emailRequired"));
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError(t("Register.emailInvalid"));
      isValid = false;
    } else if (!isUnbAlunoEmail(email)) {
      setEmailError(t("Register.emailDomain"));
      isValid = false;
    }

    // Validar senha
    if (!password.trim()) {
      setPasswordError(t("Register.passwordRequired"));
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError(t("Register.passwordTooShort"));
      isValid = false;
    } else if (password.length > 24) {
      setPasswordError(t("Register.passwordTooLong"));
      isValid = false;
    } else if (!PASSWORD_REGEX.test(password)) {
      setPasswordError(t("Register.passwordInvalid"));
      isValid = false;
    }

    // Validar telefone
    if (!phoneNumber.trim()) {
      setPhoneError(t("Register.phoneRequired"));
      isValid = false;
    } else if (!validatePhone(phoneNumber)) {
      setPhoneError(t("Register.phoneInvalid"));
      isValid = false;
    }

    // Validar CPF
    if (!cpf.trim()) {
      setCpfError(t("Register.cpfRequired"));
      isValid = false;
    } else if (!validateCpf(cpf)) {
      setCpfError(t("Register.cpfInvalid"));
      isValid = false;
    }

    // Validar endereço
    if (!address.trim()) {
      setAddressError(t("Register.addressRequired"));
      isValid = false;
    } else if (address.trim().length < 5) {
      setAddressError(t("Register.addressTooShort"));
      isValid = false;
    }

    return isValid;
  };

  const missingPasswordRequirements = getMissingPasswordRequirements(password);
  const showPasswordRequirements =
    password.length > 0 && missingPasswordRequirements.length > 0;

  const handleRegister = async () => {
    // Validar formulário antes de enviar
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setConnectionError(false);
    setFormError("");

    try {
      const phone = phoneNumber.replace(/\D/g, "");
      const cleanCpf = cpf.replace(/\D/g, "");
      const normalizedEmail = email.trim().toLowerCase();

      const response = await api.post(
        AUTH_ROUTES.REGISTER,
        {
          username,
          email: normalizedEmail,
          password,
          phone,
          cpf: cleanCpf,
          address: address.trim(),
        },
        { headers: { Accept: "application/json" } },
      );

      if (response.data?.code === "VERIFICATION_CODE_SENT") {
        setVerificationNotice(
          response.status === 200
            ? t("Register.pendingVerificationCodeSent")
            : t("Register.verificationCodeSent"),
        );
      }

      setVerificationEmail(normalizedEmail);
    } catch (error) {
      const data = error.data || {};

      if (isApiConnectionError(error)) {
        setConnectionError(true);
        return;
      }

      if (data.errors?.length && applyServerErrors(data.errors)) {
        return;
      }

      if (
        error.status === 429 ||
        data.code === "REGISTER_RATE_LIMIT_EXCEEDED"
      ) {
        setFormError(getRateLimitMessage(data.retryAfter));
        return;
      }

      if (error.status === 400) {
        // Bad Request - dados inválidos
        if (data.message?.toLowerCase().includes("email")) {
          setEmailError(t("Register.emailInvalid"));
        } else if (
          data.message?.toLowerCase().includes("username") ||
          data.message?.toLowerCase().includes("nome")
        ) {
          setUsernameError(t("Register.usernameInvalid"));
        } else if (
          data.message?.toLowerCase().includes("phone") ||
          data.message?.toLowerCase().includes("telefone")
        ) {
          setPhoneError(t("Register.phoneInvalid"));
        } else if (data.message?.toLowerCase().includes("cpf")) {
          setCpfError(t("Register.cpfInvalid"));
        } else if (
          data.message?.toLowerCase().includes("password") ||
          data.message?.toLowerCase().includes("senha")
        ) {
          setPasswordError(t("Register.passwordInvalid"));
        } else if (
          data.message?.toLowerCase().includes("address") ||
          data.message?.toLowerCase().includes("endereço")
        ) {
          setAddressError(t("Register.addressTooShort"));
        } else {
          Alert.alert(t("Register.errorTitle"), t("Register.errorMessage"));
        }
      } else if (error.status === 409) {
        if (data.code === "CPF_ALREADY_REGISTERED" || data.field === "cpf") {
          setCpfError(t("Register.cpfExists"));
        } else {
          setEmailError(t("Register.emailExists"));
        }
      } else {
        Alert.alert(t("Register.errorTitle"), t("Register.errorMessage"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerificationComplete = async (authData) => {
    if (!authData?.token) {
      Alert.alert(
        t("EmailVerification.verifiedTitle"),
        t("EmailVerification.verifiedRegisterMessage"),
      );
      navigation.navigate("Login");
      return;
    }

    const token = await persistAuthSession(authData);
    Alert.alert(
      t("EmailVerification.verifiedTitle"),
      t("EmailVerification.verifiedRegisterMessage"),
    );

    if (onLogin) {
      onLogin(token);
    } else {
      navigation.navigate("Login");
    }
  };

  const handleBackFromVerification = () => {
    setVerificationEmail("");
    setVerificationNotice("");
  };

  const loginFooter = (
    <View style={styles.loginContainer}>
      <Text style={styles.loginText}>{t("Register.hasAccount")}</Text>
      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.loginLink}>{t("Register.backToLogin")}</Text>
      </TouchableOpacity>
    </View>
  );

  if (verificationEmail) {
    return (
      <AuthScreenShell footer={loginFooter}>
        <VerificationCodeCard
          email={verificationEmail}
          initialSuccessMessage={verificationNotice}
          onBack={handleBackFromVerification}
          onVerified={handleVerificationComplete}
        />
      </AuthScreenShell>
    );
  }

  return (
    <AuthScreenShell footer={loginFooter}>
      <Text style={styles.title}>{t("Register.title")}</Text>
      <Text style={styles.subtitle}>{t("Register.subtitle")}</Text>

      <AuthTextField
        label={t("Register.usernameLabel")}
        value={username}
        onChangeText={(text) => {
          setUsername(text);
          if (usernameError) setUsernameError("");
          if (formError) setFormError("");
        }}
        placeholder={t("Register.usernamePlaceholder")}
        iconName="person-outline"
        error={usernameError}
        editable={!loading}
        autoCapitalize="words"
        focused={usernameFocused}
        onFocus={() => setUsernameFocused(true)}
        onBlur={() => setUsernameFocused(false)}
      />

      <AuthTextField
        label={t("Register.emailLabel")}
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (emailError) setEmailError("");
          if (formError) setFormError("");
        }}
        placeholder={t("Register.emailPlaceholder")}
        iconName="mail-outline"
        error={emailError}
        editable={!loading}
        keyboardType="email-address"
        focused={emailFocused}
        onFocus={() => setEmailFocused(true)}
        onBlur={handleEmailBlur}
      />

      <AuthTextField
        label={t("Register.passwordLabel")}
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (passwordError) setPasswordError("");
          if (formError) setFormError("");
        }}
        placeholder={t("Register.passwordPlaceholder")}
        iconName="lock-closed-outline"
        error={passwordError}
        editable={!loading}
        secureTextEntry={!showPassword}
        showToggle
        visible={showPassword}
        onToggleVisibility={() => setShowPassword(!showPassword)}
        focused={passwordFocused}
        onFocus={() => setPasswordFocused(true)}
        onBlur={() => setPasswordFocused(false)}
      />

      {showPasswordRequirements ? (
        <View style={styles.passwordRequirementsContainer}>
          <Text style={styles.passwordRequirementsTitle}>
            {t("Register.passwordRequirementsTitle")}
          </Text>
          {missingPasswordRequirements.map((requirement) => (
            <Text
              key={requirement.key}
              style={styles.passwordRequirementMissing}
            >
              {t(requirement.labelKey)}
            </Text>
          ))}
        </View>
      ) : null}

      <AuthTextField
        label={t("Register.phoneLabel")}
        value={phoneNumber}
        onChangeText={(text) => {
          setPhoneNumber(formatPhone(text));
          if (phoneError) setPhoneError("");
          if (formError) setFormError("");
        }}
        placeholder={t("Register.phonePlaceholder")}
        iconName="call-outline"
        error={phoneError}
        editable={!loading}
        keyboardType="phone-pad"
        focused={phoneFocused}
        onFocus={() => setPhoneFocused(true)}
        onBlur={() => setPhoneFocused(false)}
      />

      <AuthTextField
        label={t("Register.cpfLabel")}
        value={cpf}
        onChangeText={(text) => {
          setCpf(formatCpf(text));
          if (cpfError) setCpfError("");
          if (formError) setFormError("");
        }}
        placeholder={t("Register.cpfPlaceholder")}
        iconName="card-outline"
        error={cpfError}
        editable={!loading}
        keyboardType="number-pad"
        focused={cpfFocused}
        onFocus={() => setCpfFocused(true)}
        onBlur={() => setCpfFocused(false)}
      />

      <AuthTextField
        label={t("Register.addressLabel")}
        value={address}
        onChangeText={(text) => {
          setAddress(text);
          if (addressError) setAddressError("");
          if (formError) setFormError("");
        }}
        placeholder={t("Register.addressPlaceholder")}
        iconName="location-outline"
        error={addressError}
        editable={!loading}
        autoCapitalize="words"
        focused={addressFocused}
        onFocus={() => setAddressFocused(true)}
        onBlur={() => setAddressFocused(false)}
      />

      {connectionError ? (
        <ConnectionErrorCard onRetry={handleRegister} />
      ) : null}

      {formError ? <Text style={styles.formError}>{formError}</Text> : null}

      <TouchableOpacity
        style={[
          styles.registerButton,
          loading && styles.registerButtonDisabled,
        ]}
        onPress={handleRegister}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator size="small" color={authColors.white} />
        ) : (
          <Text style={styles.registerButtonText}>
            {t("Register.registerButton")}
          </Text>
        )}
      </TouchableOpacity>
    </AuthScreenShell>
  );
};

export default RegistrationScreen;
