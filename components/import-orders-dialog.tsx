"use client"

import * as React from "react"
import { useState, useRef, useMemo } from "react"
import * as XLSX from "xlsx"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  UploadCloudIcon,
  FileSpreadsheetIcon,
  CheckCircle2Icon,
  AlertCircleIcon,
  AlertTriangleIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  DownloadIcon,
  RefreshCwIcon,
  XIcon,
  FileTextIcon,
  Loader2Icon,
  CheckIcon,
} from "lucide-react"
import { api } from "@/lib/api"
import type { Order } from "@/types"

export interface ImportOrdersDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
  existingOrders?: Order[]
}

// Field definitions for column mapping
interface FieldDef {
  key: string
  label: string
  required: boolean
  aliases: string[]
  description: string
}

const FIELD_DEFINITIONS: FieldDef[] = [
  {
    key: "customerName",
    label: "Customer Name",
    required: true,
    aliases: ["customer name", "name", "customer", "buyer", "client", "full name", "recipient"],
    description: "Full name of the recipient",
  },
  {
    key: "customerPhone",
    label: "Customer Phone",
    required: true,
    aliases: ["customer phone", "phone", "mobile", "contact", "phone number", "mobile number", "tel"],
    description: "10-digit mobile number",
  },
  {
    key: "customerEmail",
    label: "Customer Email",
    required: false,
    aliases: ["customer email", "email", "mail", "email address", "buyer email"],
    description: "Email address for notifications",
  },
  {
    key: "addressHouse",
    label: "Delivery Address",
    required: true,
    aliases: ["delivery address", "address", "street", "house", "shipping address", "address line 1", "flat"],
    description: "House/flat number, building, street address",
  },
  {
    key: "city",
    label: "City",
    required: true,
    aliases: ["city", "town", "district", "destination city"],
    description: "Destination city",
  },
  {
    key: "state",
    label: "State",
    required: true,
    aliases: ["state", "province", "region"],
    description: "Destination state",
  },
  {
    key: "pincode",
    label: "Pincode",
    required: true,
    aliases: ["pincode", "pin", "zip", "postal code", "zip code", "postalcode"],
    description: "6-digit postal pincode",
  },
  {
    key: "productName",
    label: "Product Name",
    required: true,
    aliases: ["product name", "product", "item", "item name", "title", "goods", "description"],
    description: "Title of the item being shipped",
  },
  {
    key: "sku",
    label: "Product SKU",
    required: false,
    aliases: ["sku", "product sku", "barcode", "item code", "code"],
    description: "Inventory SKU or product code",
  },
  {
    key: "quantity",
    label: "Quantity",
    required: true,
    aliases: ["quantity", "qty", "count", "units", "number of items"],
    description: "Number of units (minimum 1)",
  },
  {
    key: "price",
    label: "Unit Price (₹)",
    required: true,
    aliases: ["unit price", "price", "amount", "rate", "cost", "item price", "value"],
    description: "Price per unit in INR",
  },
  {
    key: "paymentMode",
    label: "Payment Mode",
    required: true,
    aliases: ["payment mode", "payment method", "mode", "payment", "type"],
    description: "prepaid or cod",
  },
  {
    key: "orderId",
    label: "Order ID (Optional)",
    required: false,
    aliases: ["order id", "id", "order number", "order_id", "invoice no", "reference"],
    description: "Custom ID or left blank for auto-generation",
  },
  {
    key: "weight",
    label: "Weight in kg (Optional)",
    required: false,
    aliases: ["weight", "wt", "weight kg", "weight(kg)", "gross weight"],
    description: "Gross weight in kg (default 0.5)",
  },
]

interface ParsedRow {
  rowIndex: number
  raw: Record<string, any>
  mapped: {
    orderId?: string
    customerName?: string
    customerPhone?: string
    customerEmail?: string
    addressHouse?: string
    city?: string
    state?: string
    pincode?: string
    productName?: string
    sku?: string
    quantity?: number
    price?: number
    paymentMode?: "prepaid" | "cod"
    weight?: number
  }
  isValid: boolean
  errors: string[]
  isDuplicate?: boolean
}

export function ImportOrdersDialog({
  open,
  onOpenChange,
  onSuccess,
  existingOrders = [],
}: ImportOrdersDialogProps) {
  // Step state (1: Upload, 2: Column Mapping, 3: Preview, 4: Ingest / Result)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)

  // Uploaded file state
  const [file, setFile] = useState<File | null>(null)
  const [sheetHeaders, setSheetHeaders] = useState<string[]>([])
  const [rawRows, setRawRows] = useState<Record<string, any>[]>([])
  const [fileName, setFileName] = useState<string>("")
  const [fileSize, setFileSize] = useState<string>("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Column mapping: fieldKey -> excelHeader
  const [mapping, setMapping] = useState<Record<string, string>>({})

  // Filter preview: "all" | "valid" | "invalid"
  const [previewFilter, setPreviewFilter] = useState<"all" | "valid" | "invalid">("all")

  // Import execution state
  const [importing, setImporting] = useState<boolean>(false)
  const [importProgress, setImportProgress] = useState<number>(0)
  const [importResults, setImportResults] = useState<{
    imported: number
    failed: number
    skippedDuplicates: number
  } | null>(null)

  // Reset dialog state
  const resetAll = () => {
    setStep(1)
    setFile(null)
    setSheetHeaders([])
    setRawRows([])
    setFileName("")
    setFileSize("")
    setMapping({})
    setPreviewFilter("all")
    setImporting(false)
    setImportProgress(0)
    setImportResults(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleClose = (newOpen: boolean) => {
    if (!importing) {
      if (!newOpen) resetAll()
      onOpenChange(newOpen)
    }
  }

  // --- Step 1: File Parsing & Sample Template Generation ---
  const handleDownloadSample = () => {
    const sampleData = [
      {
        "Order ID": "RATI-200101",
        "Customer Name": "Aarav Patel",
        "Customer Phone": "9876543210",
        "Customer Email": "aarav.patel@gmail.com",
        "Delivery Address": "Flat 402, Sunshine Heights, MG Road",
        "City": "Mumbai",
        "State": "Maharashtra",
        "Pincode": "400001",
        "Product Name": "Organic Cold-Pressed Coconut Oil 500ml",
        "SKU": "OIL-COC-500",
        "Quantity": 2,
        "Unit Price (₹)": 450,
        "Payment Mode": "prepaid",
        "Weight in kg": 1.2,
      },
      {
        "Order ID": "RATI-200102",
        "Customer Name": "Priya Sharma",
        "Customer Phone": "9123456780",
        "Customer Email": "priya.s@yahoo.com",
        "Delivery Address": "Plot 18, Sector 14, Hiranandani",
        "City": "Pune",
        "State": "Maharashtra",
        "Pincode": "411028",
        "Product Name": "Pure Rose Water Mist 100ml",
        "SKU": "MIST-ROS-100",
        "Quantity": 1,
        "Unit Price (₹)": 399,
        "Payment Mode": "cod",
        "Weight in kg": 0.4,
      },
      {
        "Order ID": "",
        "Customer Name": "Vikram Singh",
        "Customer Phone": "9988776655",
        "Customer Email": "vikram.singh@outlook.com",
        "Delivery Address": "House 24, Defence Colony, Ring Road",
        "City": "New Delhi",
        "State": "Delhi",
        "Pincode": "110024",
        "Product Name": "Aloe Vera Soothing Gel 200g",
        "SKU": "GEL-ALOE-200",
        "Quantity": 3,
        "Unit Price (₹)": 280,
        "Payment Mode": "prepaid",
        "Weight in kg": 0.8,
      },
    ]

    const worksheet = XLSX.utils.json_to_sheet(sampleData)
    // Adjust column widths for easy reading
    worksheet["!cols"] = [
      { wch: 14 },
      { wch: 18 },
      { wch: 16 },
      { wch: 26 },
      { wch: 36 },
      { wch: 14 },
      { wch: 14 },
      { wch: 10 },
      { wch: 38 },
      { wch: 14 },
      { wch: 10 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
    ]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Orders Template")
    XLSX.writeFile(workbook, "rati_orders_sample_template.xlsx")
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) processFile(selectedFile)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) processFile(droppedFile)
  }

  const processFile = (inputFile: File) => {
    const isExcel =
      inputFile.name.endsWith(".xlsx") ||
      inputFile.name.endsWith(".xls") ||
      inputFile.name.endsWith(".csv")
    if (!isExcel) {
      alert("Please upload a valid Excel file (.xlsx, .xls) or CSV.")
      return
    }

    setFile(inputFile)
    setFileName(inputFile.name)
    setFileSize(
      inputFile.size > 1024 * 1024
        ? `${(inputFile.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(inputFile.size / 1024).toFixed(1)} KB`
    )

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: "array" })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const json: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, {
          defval: "",
        })

        if (!json || json.length === 0) {
          alert("The uploaded spreadsheet appears to be empty.")
          return
        }

        // Get header keys from first row
        const headers = Object.keys(json[0]).filter((h) => h.trim() !== "")
        setSheetHeaders(headers)
        setRawRows(json)

        // Automatically infer mapping based on field definition aliases
        const autoMap: Record<string, string> = {}
        FIELD_DEFINITIONS.forEach((field) => {
          const match = headers.find((h) => {
            const cleanH = h.toLowerCase().trim().replace(/[^a-z0-9]/g, "")
            return field.aliases.some((alias) => {
              const cleanA = alias.toLowerCase().trim().replace(/[^a-z0-9]/g, "")
              return cleanH === cleanA || cleanH.includes(cleanA)
            })
          })
          if (match) {
            autoMap[field.key] = match
          }
        })

        setMapping(autoMap)
        setStep(2) // proceed to mapping review
      } catch (err) {
        console.error("Excel parse error", err)
        alert("Failed to parse Excel file. Please ensure it is a valid .xlsx or .xls file.")
      }
    }
    reader.readAsArrayBuffer(inputFile)
  }

  // Check which mandatory fields are mapped
  const missingMandatoryFields = useMemo(() => {
    return FIELD_DEFINITIONS.filter((f) => f.required && !mapping[f.key])
  }, [mapping])

  // --- Step 3: Row-Level Validation & Normalization ---
  const existingOrderIds = useMemo(() => {
    return new Set(existingOrders.map((o) => o.id.toLowerCase().trim()))
  }, [existingOrders])

  const parsedRows: ParsedRow[] = useMemo(() => {
    if (rawRows.length === 0) return []

    return rawRows.map((row, idx) => {
      const getVal = (key: string): string => {
        const header = mapping[key]
        if (!header) return ""
        return String(row[header] ?? "").trim()
      }

      const errors: string[] = []

      // Customer Name
      const customerName = getVal("customerName")
      if (!customerName) errors.push("Customer name is required")

      // Customer Phone
      const rawPhone = getVal("customerPhone")
      const cleanPhone = rawPhone.replace(/\D/g, "")
      if (!cleanPhone) {
        errors.push("Phone number is required")
      } else if (cleanPhone.length < 10) {
        errors.push("Phone must be at least 10 digits")
      }
      const customerPhone = cleanPhone.slice(-10) // standard 10 digit Indian mobile

      // Email
      const customerEmail = getVal("customerEmail")

      // Address
      const addressHouse = getVal("addressHouse")
      if (!addressHouse) errors.push("Delivery address is required")

      // City & State
      const city = getVal("city") || "Pune"
      const state = getVal("state") || "Maharashtra"
      if (!city) errors.push("City is required")

      // Pincode
      const rawPincode = getVal("pincode").replace(/\D/g, "")
      if (!rawPincode) {
        errors.push("Pincode is required")
      } else if (rawPincode.length !== 6) {
        errors.push("Pincode must be 6 digits")
      }
      const pincode = rawPincode

      // Product & SKU
      const productName = getVal("productName")
      if (!productName) errors.push("Product name is required")
      const sku = getVal("sku") || `SKU-${Math.floor(1000 + Math.random() * 9000)}`

      // Quantity
      const rawQty = parseFloat(getVal("quantity"))
      const quantity = isNaN(rawQty) || rawQty <= 0 ? 1 : Math.floor(rawQty)
      if (isNaN(rawQty) || rawQty <= 0) {
        errors.push("Quantity must be at least 1")
      }

      // Price
      const rawPrice = parseFloat(getVal("price").replace(/[^\d.]/g, ""))
      const price = isNaN(rawPrice) || rawPrice < 0 ? 0 : rawPrice
      if (isNaN(rawPrice) || rawPrice <= 0) {
        errors.push("Price must be a valid positive amount")
      }

      // Payment Mode
      const rawPayment = getVal("paymentMode").toLowerCase()
      const paymentMode: "prepaid" | "cod" = rawPayment.includes("cod") ? "cod" : "prepaid"

      // Weight
      const rawWeight = parseFloat(getVal("weight"))
      const weight = isNaN(rawWeight) || rawWeight <= 0 ? 0.5 : rawWeight

      // Order ID & Duplicate Check
      const rawOrderId = getVal("orderId")
      let isDuplicate = false
      if (rawOrderId && existingOrderIds.has(rawOrderId.toLowerCase().trim())) {
        isDuplicate = true
        errors.push(`Duplicate Order ID (${rawOrderId}) already exists in system`)
      }

      const isValid = errors.length === 0

      return {
        rowIndex: idx + 1,
        raw: row,
        mapped: {
          orderId: rawOrderId || undefined,
          customerName,
          customerPhone,
          customerEmail: customerEmail || undefined,
          addressHouse,
          city,
          state,
          pincode,
          productName,
          sku,
          quantity,
          price,
          paymentMode,
          weight,
        },
        isValid,
        errors,
        isDuplicate,
      }
    })
  }, [rawRows, mapping, existingOrderIds])

  const validRows = useMemo(() => parsedRows.filter((r) => r.isValid), [parsedRows])
  const invalidRows = useMemo(() => parsedRows.filter((r) => !r.isValid), [parsedRows])

  const filteredPreviewRows = useMemo(() => {
    if (previewFilter === "valid") return validRows
    if (previewFilter === "invalid") return invalidRows
    return parsedRows
  }, [previewFilter, parsedRows, validRows, invalidRows])

  // --- Step 4: Import Execution ---
  const handleExecuteImport = async () => {
    if (validRows.length === 0) {
      alert("There are no valid orders to import.")
      return
    }

    setImporting(true)
    setImportProgress(15)

    // Prepare orders payload adhering exactly to Order schema
    const ordersToCreate = validRows.map((r) => {
      const m = r.mapped
      const totalAmount = (m.price || 0) * (m.quantity || 1)

      return {
        id: m.orderId || undefined,
        customer: {
          name: m.customerName || "Customer",
          phone: m.customerPhone || "9999999999",
          email: m.customerEmail,
        },
        city: m.city || "Pune",
        state: m.state || "Maharashtra",
        pincode: m.pincode || "411001",
        address: {
          house: m.addressHouse || "",
          type: "residential" as const,
        },
        items: [
          {
            name: m.productName || "General Item",
            sku: m.sku || "SKU-AUTO",
            quantity: m.quantity || 1,
            price: m.price || 0,
          },
        ],
        amount: totalAmount,
        paymentMode: m.paymentMode || "prepaid",
        codAmount: m.paymentMode === "cod" ? totalAmount : undefined,
        status: "New" as const,
        courier: "Blue Dart" as const,
        weight: m.weight || 0.5,
        dimensions: { length: 15, breadth: 10, height: 8 },
        source: "Manual" as const, // Or Shopify/Manual
      }
    })

    // Simulate progress animation for large batches so UI remains silky smooth
    setImportProgress(50)
    await new Promise((r) => setTimeout(r, 400))
    setImportProgress(85)

    try {
      await api.bulkAddOrders(ordersToCreate)
      setImportProgress(100)
      setImportResults({
        imported: ordersToCreate.length,
        failed: invalidRows.length,
        skippedDuplicates: parsedRows.filter((r) => r.isDuplicate).length,
      })
      setStep(4)
      if (onSuccess) onSuccess()
    } catch (err) {
      console.error("Failed to bulk import orders", err)
      alert("An unexpected error occurred during import. Please retry.")
    } finally {
      setImporting(false)
    }
  }

  // Export failed rows report with error column
  const handleDownloadFailedReport = () => {
    if (invalidRows.length === 0) return

    const exportData = invalidRows.map((r) => ({
      ...r.raw,
      "Validation Errors": r.errors.join("; "),
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Failed Orders")
    XLSX.writeFile(workbook, `failed_orders_report_${Date.now()}.xlsx`)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] sm:max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 bg-white border-[#EAEFF5]">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <FileSpreadsheetIcon className="size-5 text-blue-900" />
                Bulk Order Excel Import
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 mt-0.5">
                Upload your merchant orders spreadsheet (.xlsx, .xls, .csv) to create shipments in bulk.
              </DialogDescription>
            </div>
            {/* Step Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold shrink-0">
              <span>Step {step} of 4</span>
            </div>
          </div>
        </DialogHeader>

        {/* ================= STEP 1: UPLOAD EXCEL ================= */}
        {step === 1 && (
          <div className="space-y-5 pt-3">
            {/* Drag & Drop Surface */}
            <div
              onDragOver={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              onDrop={handleDrop}
              className="border-2 border-dashed border-slate-300 hover:border-blue-900/60 rounded-2xl p-6 sm:p-10 bg-slate-50/70 hover:bg-slate-50 transition-all text-center flex flex-col items-center justify-center cursor-pointer group"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="size-12 sm:size-14 rounded-2xl bg-slate-100 group-hover:bg-blue-900/10 flex items-center justify-center text-slate-600 group-hover:text-blue-900 transition-colors mb-3">
                <UploadCloudIcon className="size-6 sm:size-7 stroke-[2]" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">
                Click to browse or drag and drop your file here
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Supports Microsoft Excel (.xlsx, .xls) and CSV files up to 10MB
              </p>

              {fileName && (
                <div className="mt-4 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 font-medium flex items-center gap-2 shadow-2xs">
                  <FileTextIcon className="size-4 text-emerald-600" />
                  <span className="font-semibold">{fileName}</span>
                  <span className="text-slate-400">({fileSize})</span>
                </div>
              )}
            </div>

            {/* Template Card */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  Need the standard format?
                </div>
                <p className="text-xs text-slate-500">
                  Download our pre-structured Excel template with sample Indian customer addresses and items.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-8 rounded-xl border-slate-300 text-slate-700 hover:bg-white text-xs font-semibold gap-1.5 shrink-0 cursor-pointer"
                onClick={handleDownloadSample}
              >
                <DownloadIcon className="size-3.5" /> Download Sample Template
              </Button>
            </div>
          </div>
        )}

        {/* ================= STEP 2: COLUMN MAPPING ================= */}
        {step === 2 && (
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">File: </span>
                <strong className="text-slate-900">{fileName}</strong>
                <span className="text-slate-400 ml-2">({rawRows.length} rows detected)</span>
              </div>
              {missingMandatoryFields.length > 0 ? (
                <span className="inline-flex items-center gap-1 text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-md">
                  <AlertTriangleIcon className="size-3.5" />
                  {missingMandatoryFields.length} mandatory field(s) unmapped
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">
                  <CheckCircle2Icon className="size-3.5" /> All required fields mapped
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500">
              Verify that each dashboard order attribute corresponds to the appropriate column header from your uploaded file.
            </p>

            <div className="border border-[#EAEFF5] rounded-xl overflow-hidden max-h-[360px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-slate-50/80 sticky top-0 z-10 border-b border-[#EAEFF5]">
                  <TableRow>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9">
                      Dashboard Field
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9">
                      Requirement
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9">
                      Matched Column in Your Excel
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9 text-center">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-[#EAEFF5]">
                  {FIELD_DEFINITIONS.map((field) => {
                    const currentMappedHeader = mapping[field.key] || ""
                    const isMapped = Boolean(currentMappedHeader)

                    return (
                      <TableRow key={field.key} className="hover:bg-slate-50/60">
                        <TableCell className="py-2.5">
                          <div className="font-semibold text-xs text-slate-900">{field.label}</div>
                          <div className="text-[11px] text-slate-400">{field.description}</div>
                        </TableCell>
                        <TableCell className="py-2.5">
                          {field.required ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-800">
                              Mandatory
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Optional
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="py-2.5 min-w-[200px]">
                          <select
                            value={currentMappedHeader}
                            onChange={(e) =>
                              setMapping((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            className={`w-full h-8 px-2.5 rounded-lg border text-xs outline-none transition-colors cursor-pointer ${
                              isMapped
                                ? "border-slate-300 bg-white text-slate-900"
                                : field.required
                                ? "border-amber-300 bg-amber-50/50 text-amber-900"
                                : "border-slate-200 bg-slate-50 text-slate-500"
                            }`}
                          >
                            <option value="">-- Do Not Map --</option>
                            {sheetHeaders.map((header) => (
                              <option key={header} value={header}>
                                {header}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                        <TableCell className="py-2.5 text-center">
                          {isMapped ? (
                            <CheckCircle2Icon className="size-4 text-emerald-600 mx-auto" />
                          ) : field.required ? (
                            <AlertCircleIcon className="size-4 text-amber-600 mx-auto" />
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* ================= STEP 3: PREVIEW & ROW VALIDATION ================= */}
        {step === 3 && (
          <div className="space-y-4 pt-2">
            {/* Stat Row & Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewFilter("all")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    previewFilter === "all"
                      ? "bg-slate-900 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-200/60"
                  }`}
                >
                  All Rows ({parsedRows.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFilter("valid")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
                    previewFilter === "valid"
                      ? "bg-emerald-700 text-white shadow-2xs"
                      : "text-emerald-700 hover:bg-emerald-50"
                  }`}
                >
                  <CheckCircle2Icon className="size-3.5" />
                  Valid ({validRows.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFilter("invalid")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ${
                    previewFilter === "invalid"
                      ? "bg-rose-700 text-white shadow-2xs"
                      : "text-rose-700 hover:bg-rose-50"
                  }`}
                >
                  <AlertCircleIcon className="size-3.5" />
                  Errors ({invalidRows.length})
                </button>
              </div>

              {invalidRows.length > 0 && (
                <span className="text-[11px] text-slate-500">
                  Rows with errors will be skipped during import.
                </span>
              )}
            </div>

            {/* Preview Table */}
            <div className="border border-[#EAEFF5] rounded-xl overflow-hidden max-h-[360px] overflow-y-auto">
              <Table>
                <TableHeader className="bg-slate-50/80 sticky top-0 z-10 border-b border-[#EAEFF5]">
                  <TableRow>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9 w-12 text-center">
                      #
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9">Customer</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9">Destination</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9">Product</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9 text-right">Amount</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9 text-center">Payment</TableHead>
                    <TableHead className="text-xs font-semibold text-slate-700 h-9">Status / Validation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-[#EAEFF5]">
                  {filteredPreviewRows.slice(0, 100).map((row) => {
                    const m = row.mapped
                    const totalVal = (m.price || 0) * (m.quantity || 1)

                    return (
                      <TableRow
                        key={row.rowIndex}
                        className={row.isValid ? "hover:bg-slate-50/60" : "bg-rose-50/40 hover:bg-rose-50/60"}
                      >
                        <TableCell className="py-2.5 text-center text-xs text-slate-400 font-mono">
                          {row.rowIndex}
                        </TableCell>
                        <TableCell className="py-2.5">
                          <div className="text-xs font-semibold text-slate-900">{m.customerName || "—"}</div>
                          <div className="text-[11px] text-slate-500">{m.customerPhone || "—"}</div>
                        </TableCell>
                        <TableCell className="py-2.5 text-xs text-slate-700 max-w-[200px] truncate">
                          <div className="truncate font-medium">{m.addressHouse || "—"}</div>
                          <div className="text-[11px] text-slate-500">
                            {m.city}, {m.state} - {m.pincode}
                          </div>
                        </TableCell>
                        <TableCell className="py-2.5 text-xs text-slate-800 max-w-[180px] truncate">
                          <div className="truncate font-medium">{m.productName || "—"}</div>
                          <div className="text-[11px] text-slate-500">
                            Qty: {m.quantity} · {m.sku}
                          </div>
                        </TableCell>
                        <TableCell className="py-2.5 text-right font-bold text-xs text-slate-900 tabular-nums">
                          ₹{totalVal.toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="py-2.5 text-center">
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            {m.paymentMode}
                          </span>
                        </TableCell>
                        <TableCell className="py-2.5">
                          {row.isValid ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                              <CheckCircle2Icon className="size-3" /> Ready
                            </span>
                          ) : (
                            <div className="space-y-0.5">
                              {row.errors.map((err, eIdx) => (
                                <div
                                  key={eIdx}
                                  className="text-[10px] font-semibold text-rose-700 bg-rose-100/70 px-2 py-0.5 rounded flex items-center gap-1"
                                >
                                  <AlertCircleIcon className="size-2.5 shrink-0" />
                                  <span>{err}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}

                  {filteredPreviewRows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-xs text-slate-400">
                        No rows found in this preview filter category.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            {parsedRows.length > 100 && (
              <p className="text-[11px] text-slate-400 text-right">
                Showing first 100 of {parsedRows.length} total rows for performance.
              </p>
            )}
          </div>
        )}

        {/* ================= STEP 4: IMPORT EXECUTION & RESULTS ================= */}
        {step === 4 && importResults && (
          <div className="space-y-5 pt-4 text-center">
            <div className="size-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckIcon className="size-7 stroke-[3]" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">Import Successfully Completed</h3>
              <p className="text-xs text-slate-500 mt-1">
                Your orders have been validated and saved into the Rati Logistics dashboard.
              </p>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 text-center">
                <span className="text-2xl font-bold text-emerald-700 tabular-nums">
                  {importResults.imported}
                </span>
                <span className="text-[11px] font-semibold text-emerald-800 block mt-0.5">
                  Imported
                </span>
              </div>
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-center">
                <span className="text-2xl font-bold text-slate-700 tabular-nums">
                  {importResults.skippedDuplicates}
                </span>
                <span className="text-[11px] font-semibold text-slate-600 block mt-0.5">
                  Duplicates
                </span>
              </div>
              <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/50 text-center">
                <span className="text-2xl font-bold text-rose-700 tabular-nums">
                  {importResults.failed}
                </span>
                <span className="text-[11px] font-semibold text-rose-800 block mt-0.5">
                  Errors Skipped
                </span>
              </div>
            </div>

            {/* Download Failed Rows Report button if any rows failed */}
            {importResults.failed > 0 && (
              <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/60 max-w-lg mx-auto flex items-center justify-between text-xs text-amber-900">
                <div className="text-left">
                  <span className="font-bold block">Need to fix failed orders?</span>
                  <span className="text-[11px] text-amber-700">
                    Download an Excel report with exact validation error explanations.
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg border-amber-300 bg-white text-amber-900 hover:bg-amber-100 text-xs font-semibold gap-1 cursor-pointer shrink-0"
                  onClick={handleDownloadFailedReport}
                >
                  <DownloadIcon className="size-3.5" /> Download Report
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Footer controls */}
        <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5">
          {/* Left Button */}
          {step === 1 && (
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto h-9 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          )}

          {step === 2 && (
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto h-9 rounded-xl text-xs font-semibold text-slate-700 gap-1 cursor-pointer"
              onClick={() => setStep(1)}
            >
              <ArrowLeftIcon className="size-3.5" /> Change File
            </Button>
          )}

          {step === 3 && (
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto h-9 rounded-xl text-xs font-semibold text-slate-700 gap-1 cursor-pointer"
              onClick={() => setStep(2)}
            >
              <ArrowLeftIcon className="size-3.5" /> Adjust Mapping
            </Button>
          )}

          {step === 4 && <div />}

          {/* Right Button */}
          {step === 1 && (
            <Button
              size="sm"
              disabled={!file}
              className="w-full sm:w-auto h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold gap-1.5 cursor-pointer disabled:opacity-50"
              onClick={() => setStep(2)}
            >
              Review Column Mapping <ArrowRightIcon className="size-3.5" />
            </Button>
          )}

          {step === 2 && (
            <Button
              size="sm"
              disabled={missingMandatoryFields.length > 0}
              className="w-full sm:w-auto h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold gap-1.5 cursor-pointer disabled:opacity-50"
              onClick={() => setStep(3)}
            >
              Preview Orders ({rawRows.length} Rows) <ArrowRightIcon className="size-3.5" />
            </Button>
          )}

          {step === 3 && (
            <Button
              size="sm"
              disabled={importing || validRows.length === 0}
              className="w-full sm:w-auto h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold gap-1.5 cursor-pointer disabled:opacity-50"
              onClick={handleExecuteImport}
            >
              {importing ? (
                <>
                  <Loader2Icon className="size-3.5 animate-spin" />
                  Importing ({importProgress}%)...
                </>
              ) : (
                <>
                  <CheckCircle2Icon className="size-3.5" />
                  Import {validRows.length} Valid Orders
                </>
              )}
            </Button>
          )}

          {step === 4 && (
            <Button
              size="sm"
              className="w-full sm:w-auto h-9 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold cursor-pointer"
              onClick={() => {
                resetAll()
                onOpenChange(false)
              }}
            >
              Done & View Orders
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
