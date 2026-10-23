import { use } from "react"
import CustomerDetailClient from "./customer-detail"

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return <CustomerDetailClient id={id} />
}
