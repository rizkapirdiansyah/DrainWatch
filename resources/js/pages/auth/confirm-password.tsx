import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import PasskeyVerify from '@/components/passkey-verify';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/password/confirm';
import {
    index as confirmOptions,
    store as confirmStore,
} from '@/actions/Laravel/Passkeys/Http/Controllers/PasskeyConfirmationController';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Konfirmasi Kata Sandi - DrainWatch" />

            <PasskeyVerify
                routes={{
                    options: confirmOptions(),
                    submit: confirmStore(),
                }}
                label="Konfirmasi dengan Passkey"
                loadingLabel="Memverifikasi..."
                separator="Atau konfirmasi dengan kata sandi"
            />

            <Form {...store.form()} resetOnSuccess={['password']}>
                {({ processing, errors }) => (
                    <div className="space-y-5">
                        <div className="grid gap-1.5">
                            <Label htmlFor="password">Kata Sandi</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                placeholder="Masukkan kata sandi Anda"
                                autoComplete="current-password"
                                autoFocus
                                className="h-10"
                            />

                            <InputError message={errors.password} />
                        </div>

                        <Button
                            className="h-10 w-full font-semibold"
                            loading={processing}
                            loadingText="Memverifikasi..."
                            data-test="confirm-password-button"
                        >
                            Konfirmasi Kata Sandi
                        </Button>
                    </div>
                )}
            </Form>
        </>
    );
}

ConfirmPassword.layout = {
    title: 'Konfirmasi Kata Sandi',
    description:
        'Area ini memerlukan verifikasi identitas. Masukkan kata sandi Anda untuk melanjutkan.',
};
