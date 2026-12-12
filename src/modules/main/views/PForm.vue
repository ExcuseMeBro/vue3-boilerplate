<template>
  <main class="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-base-200 px-6 py-12">
    <vee-form
      class="card w-full max-w-md border border-base-300 bg-base-100 shadow-xl"
      :validation-schema="schema"
      :initial-values="{ country: 'USA' }"
      @input="validated = false"
      @submit="validated = true"
    >
      <div class="card-body">
        <h1 class="card-title text-2xl">{{ t('form.title') }}</h1>

        <div v-if="validated" class="alert alert-success" role="status">
          <span>{{ t('form.success') }}</span>
        </div>

        <FInput v-for="field in formFields" :key="field.name" :attrs="field" />

        <label class="form-control min-w-80">
          <span class="label pb-1">
            <span class="label-text">{{ t('form.country') }}</span>
          </span>
          <vee-field as="select" name="country" class="select select-bordered w-full max-w-xs">
            <option v-for="country in countries" :key="country" :value="country">
              {{ country }}
            </option>
          </vee-field>
          <span class="label pt-1">
            <ErrorMessage class="label-text-alt text-xs text-error" name="country" />
          </span>
        </label>

        <button class="btn btn-primary mt-3 w-full" type="submit">
          {{ t('form.submit') }}
        </button>
      </div>
    </vee-form>
  </main>
</template>

<script setup lang="ts">
import { ErrorMessage, Field as VeeField, Form as VeeForm } from 'vee-validate'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import FInput from '@/core/components/common/form/FInput.vue'
import type { IFormField } from '@/core/models'
import '@/core/plugins/veeValidation'

const { t } = useI18n()

const schema = {
  username: 'required|min:3|max:50|alpha_spaces',
  email: 'required|min:3|max:50|email',
  age: 'required|min_value:1|max_value:100',
  password: 'required|min:8',
  password_confirmation: 'password_mismatch:@password',
  country: 'required|country_excluded:Africa',
}

const countries = ['USA', 'Mexico', 'Germany', 'Africa']
const validated = ref(false)

const formFields = computed<IFormField[]>(() => [
  {
    name: 'username',
    type: 'text',
    placeholder: t('form.placeholders.username'),
    label: t('form.fields.username'),
  },
  {
    name: 'email',
    type: 'email',
    placeholder: t('form.placeholders.email'),
    label: t('form.fields.email'),
  },
  {
    name: 'age',
    type: 'number',
    placeholder: t('form.placeholders.age'),
    label: t('form.fields.age'),
    mask: '###',
  },
  {
    name: 'password',
    type: 'password',
    placeholder: t('form.placeholders.password'),
    label: t('form.fields.password'),
  },
  {
    name: 'password_confirmation',
    type: 'password',
    placeholder: t('form.placeholders.passwordConfirmation'),
    label: t('form.fields.passwordConfirmation'),
  },
])
</script>
