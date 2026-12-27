import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_ANALYTICS_ENDPOINT: {
		public: true,
		static: true,
		schema: (value) => value || undefined,
		description: 'Alamat penerima hitungan agregat. Kosong berarti analitik mati.'
	}
});
