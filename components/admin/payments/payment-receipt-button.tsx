
"use client";

import { useState } from "react";
import { Eye, X } from "lucide-react";
import { PaymentReceipt } from "./payment-receipt";

type ReceiptPayment = React.ComponentProps<typeof PaymentReceipt>["payment"];

export function PaymentReceiptButton({
    payment,
}: {
    payment: ReceiptPayment;
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
            >
                <Eye size={15} />
                View Receipt
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
                    <div className="mx-auto my-6 max-w-4xl rounded-xl bg-white p-4 sm:p-6">
                        <div className="mb-4 flex items-center justify-between print:hidden">
                            <h2 className="font-semibold text-gray-900">
                                Payment Receipt
                            </h2>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="rounded-lg p-2 hover:bg-gray-100"
                                aria-label="Close receipt"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <PaymentReceipt payment={payment} />
                    </div>
                </div>
            )}
        </>
    );
}
