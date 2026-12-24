
"use client";

import { Printer } from "lucide-react";

type PaymentReceiptProps = {
    payment: {
        id: string;
        receiptNumber: string;
        amount: string;
        method: string;
        status: string;
        paidAt: string | null;
        transactionReference: string | null;
        notes: string | null;
        admission: {
            admissionNumber: string;
            courseFee: string;
            student: {
                admissionNo: string;
                user: {
                    name: string;
                    email: string | null;
                    phone: string | null;
                };
            };
            batch: {
                course: {
                    name: string;
                };
            };
            branch: {
                name: string;
            };
        };
        recordedBy: {
            name: string;
        };
        previousPaid: string;
        remainingBalance: string;
    };
};

function numberToWords(amount: number): string {
    const ones = [
        "", "One", "Two", "Three", "Four", "Five",
        "Six", "Seven", "Eight", "Nine", "Ten",
        "Eleven", "Twelve", "Thirteen", "Fourteen",
        "Fifteen", "Sixteen", "Seventeen", "Eighteen",
        "Nineteen",
    ];

    const tens = [
        "", "", "Twenty", "Thirty", "Forty",
        "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
    ];

    function convert(n: number): string {
        if (n < 20) return ones[n];
        if (n < 100) {
            return tens[Math.floor(n / 10)] +
                (n % 10 ? " " + ones[n % 10] : "");
        }
        if (n < 1000) {
            return ones[Math.floor(n / 100)] + " Hundred" +
                (n % 100 ? " " + convert(n % 100) : "");
        }
        if (n < 100000) {
            return convert(Math.floor(n / 1000)) + " Thousand" +
                (n % 1000 ? " " + convert(n % 1000) : "");
        }
        if (n < 10000000) {
            return convert(Math.floor(n / 100000)) + " Lakh" +
                (n % 100000 ? " " + convert(n % 100000) : "");
        }
        return convert(Math.floor(n / 10000000)) + " Crore" +
            (n % 10000000 ? " " + convert(n % 10000000) : "");
    }

    const rupees = Math.floor(amount);
    const paise = Math.round((amount - rupees) * 100);

    return (
        convert(rupees) +
        " Rupees" +
        (paise ? " and " + convert(paise) + " Paise" : "") +
        " Only"
    );
}

export function PaymentReceipt({ payment }: PaymentReceiptProps) {
    const amount = Number(payment.amount);

    const formatAmount = (value: number) =>
        `₹${value.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const paymentDate = payment.paidAt
        ? new Date(payment.paidAt).toLocaleDateString("en-IN")
        : "-";

    return (
        <div className="space-y-4">
            <div className="flex justify-end print:hidden">
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
                >
                    <Printer size={18} />
                    Print Receipt
                </button>
            </div>

            <style jsx global>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 12mm;
                    }

                    body * {
                        visibility: hidden !important;
                    }

                    .hsja-receipt,
                    .hsja-receipt * {
                        visibility: visible !important;
                    }

                    .hsja-receipt {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        border: none !important;
                        box-shadow: none !important;
                    }
                }
            `}</style>

            <div className="hsja-receipt mx-auto max-w-3xl border-2 border-gray-800 bg-white p-8 text-gray-900 shadow-sm">
                <div className="border-b-2 border-gray-800 pb-5 text-center">
                    <div className="mb-3">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-800 text-xl font-bold text-emerald-800">
                            HSJA
                        </div>
                    </div>

                    <h1 className="text-xl font-bold uppercase">
                        HSJA HINDWAN SEWA JYOTI ASSOCIATION
                    </h1>

                    <p className="mt-2 text-xs">
                        CIN: U88900HR2026NPL154101
                    </p>
                    <p className="text-xs">
                        PAN: AAJCH1371F | TAN: RTKH11388G
                    </p>

                    <p className="mx-auto mt-2 max-w-xl text-xs">
                        Registered Office: S/O Partap Singh, Balsamand,
                        Rawalwas Khurd, Hindwan (56), Balsmand B.O.,
                        Hisar, Haryana, India - 125004
                    </p>
                </div>

                <div className="py-5 text-center">
                    <h2 className="text-xl font-bold uppercase tracking-wider">
                        Fee Payment Receipt
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                        Original Receipt
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-y border-gray-300 py-4 text-sm">
                    <div>
                        <p className="text-xs text-gray-500">Receipt Number</p>
                        <p className="font-bold">{payment.receiptNumber}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-500">Payment Date</p>
                        <p className="font-semibold">{paymentDate}</p>
                    </div>
                </div>

                <div className="space-y-3 py-5 text-sm">
                    <h3 className="font-bold uppercase text-emerald-900">
                        Student Details
                    </h3>

                    <div className="grid grid-cols-2 gap-4">
                        <p>
                            <span className="text-gray-500">Student Name:</span>
                            <br />
                            <strong>{payment.admission.student.user.name}</strong>
                        </p>
                        <p>
                            <span className="text-gray-500">Student ID:</span>
                            <br />
                            <strong>{payment.admission.student.admissionNo}</strong>
                        </p>
                        <p>
                            <span className="text-gray-500">Admission Number:</span>
                            <br />
                            <strong>{payment.admission.admissionNumber}</strong>
                        </p>
                        <p>
                            <span className="text-gray-500">Phone:</span>
                            <br />
                            <strong>{payment.admission.student.user.phone || "-"}</strong>
                        </p>
                        <p>
                            <span className="text-gray-500">Course:</span>
                            <br />
                            <strong>{payment.admission.batch.course.name}</strong>
                        </p>
                        <p>
                            <span className="text-gray-500">Training Centre:</span>
                            <br />
                            <strong>{payment.admission.branch.name}</strong>
                        </p>
                    </div>
                </div>

                <div className="border-y border-gray-300 py-5">
                    <h3 className="mb-3 font-bold uppercase text-emerald-900">
                        Payment Details
                    </h3>

                    <table className="w-full text-sm">
                        <tbody>
                            <tr className="border-b">
                                <td className="py-2">Total Course Fee</td>
                                <td className="py-2 text-right font-semibold">
                                    {formatAmount(Number(payment.admission.courseFee))}
                                </td>
                            </tr>
                            <tr className="border-b">
                                <td className="py-2">Previous Amount Paid</td>
                                <td className="py-2 text-right font-semibold">
                                    {formatAmount(Number(payment.previousPaid))}
                                </td>
                            </tr>
                            <tr className="border-b">
                                <td className="py-2">Current Payment</td>
                                <td className="py-2 text-right font-bold text-green-700">
                                    {formatAmount(amount)}
                                </td>
                            </tr>
                            <tr>
                                <td className="py-2">Remaining Balance</td>
                                <td className="py-2 text-right font-bold">
                                    {formatAmount(Number(payment.remainingBalance))}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="mt-5 rounded-lg border border-gray-300 p-4">
                    <p className="text-xs text-gray-500">Amount Received</p>
                    <p className="text-2xl font-bold text-green-700">
                        {formatAmount(amount)}
                    </p>
                    <p className="mt-2 text-xs">
                        <strong>Amount in Words:</strong>{" "}
                        {numberToWords(amount)}
                    </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-500">Payment Method</p>
                        <p className="font-semibold">
                            {payment.method.replaceAll("_", " ")}
                        </p>
                    </div>
                    <div>
                        <p className="text-gray-500">Transaction Reference</p>
                        <p className="font-semibold">
                            {payment.transactionReference || "-"}
                        </p>
                    </div>
                    <div>
                        <p className="text-gray-500">Payment Status</p>
                        <p className="font-semibold">{payment.status}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Recorded By</p>
                        <p className="font-semibold">{payment.recordedBy.name}</p>
                    </div>
                </div>

                {payment.notes && (
                    <div className="mt-4 text-sm">
                        <p className="text-gray-500">Notes</p>
                        <p>{payment.notes}</p>
                    </div>
                )}

                <div className="mt-12 grid grid-cols-2 gap-8 text-center text-sm">
                    <div>
                        <div className="border-t border-gray-500 pt-2">
                            Student / Guardian Signature
                        </div>
                    </div>
                    <div>
                        <div className="border-t border-gray-500 pt-2">
                            Authorised Signatory
                        </div>
                    </div>
                </div>

                <p className="mt-8 border-t border-gray-300 pt-3 text-center text-xs text-gray-500">
                    This is a computer-generated receipt. Please keep it for
                    your records.
                </p>
            </div>
        </div>
    );
}
