package utils

import (
	"crypto/aes"
	"crypto/cipher"
	"encoding/base64"
	"errors"
)

// 32 Bytes Key for AES-256
var AESKey = []byte("SmartParkSecretKey12345678901234")

// 16 Bytes IV
var AESIv = []byte("1234567890123456")

func PKCS7Unpad(data []byte) ([]byte, error) {
	length := len(data)
	if length == 0 {
		return nil, errors.New("empty data")
	}
	paddingLen := int(data[length-1])
	if paddingLen > length || paddingLen == 0 {
		return nil, errors.New("invalid padding")
	}
	return data[:(length - paddingLen)], nil
}

func DecryptAES(base64Payload string) ([]byte, error) {
	ciphertext, err := base64.StdEncoding.DecodeString(base64Payload)
	if err != nil {
		return nil, err
	}

	block, err := aes.NewCipher(AESKey)
	if err != nil {
		return nil, err
	}

	if len(ciphertext) < aes.BlockSize {
		return nil, errors.New("ciphertext too short")
	}

	if len(ciphertext)%aes.BlockSize != 0 {
		return nil, errors.New("ciphertext is not a multiple of the block size")
	}

	mode := cipher.NewCBCDecrypter(block, AESIv)
	mode.CryptBlocks(ciphertext, ciphertext)

	unpadded, err := PKCS7Unpad(ciphertext)
	if err != nil {
		return nil, err
	}

	return unpadded, nil
}
