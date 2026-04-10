import fitz
import sys

def read_pdf(path):
    doc = fitz.open(path)
    for page in doc:
        print(page.get_text().encode('utf-8', 'replace').decode('utf-8'))

if __name__ == "__main__":
    if len(sys.argv) > 1:
        read_pdf(sys.argv[1])
