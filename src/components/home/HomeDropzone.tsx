"use client";

import React from "react";
import { useRouter } from "next/navigation";
import FileDropzone from "@/components/common/FileDropzone";

export default function HomeDropzone() {
  const router = useRouter();

  const handleAction = (files: File[]) => {
    if (!files || files.length === 0) return;
    const first = files[0];
    const name = first.name.toLowerCase();

    if (name.endsWith(".pdf")) {
      router.push("/edit-pdf");
    } else if (name.endsWith(".docx") || name.endsWith(".doc")) {
      router.push("/edit-word");
    } else if (name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".csv")) {
      if (typeof window !== "undefined") {
        (window as any).__PENDING_EXCEL_FILE__ = first;
      }
      router.push("/excel");
    } else if (
      name.endsWith(".png") ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg") ||
      name.endsWith(".webp")
    ) {
      router.push("/image-tools");
    } else {
      router.push("/pdf-tools");
    }
  };

  return (
    <FileDropzone
      colorScheme="yellow"
      buttonText="CHOOSE ANY FILE"
      dropText="or drop files here"
      multiple={true}
      actionButtonText="Process File"
      onActionClick={handleAction}
    />
  );
}

